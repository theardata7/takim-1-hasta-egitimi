import { AppBackdrop } from "../components/app-ui";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  StyleSheet,
  Keyboard,
  Alert,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import {RecipePhoto} from "../components/recipe-photo";
import {recipes} from "../data/recipe-library.cjs";
import {calculateRecipeNutrition,recipeById,recipeNutritionById} from "../data/recipe-nutrition.cjs";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  yemekAdiEslesir,
} from "../data/turkce-arama";
import { accountStorageKey } from "../services/account-storage";
import yemekKatalogu from "../data/yemek-katalogu.json";

type Yemek = {
  id: string;
  ad: string;
  mutfak: string;
  kategori: string;
  etiketler: string[];
  veriTuru?: "usda" | "tahmini" | "veri-yok";
  tarifId?: string;
  kalori?: number;
  protein?: number;
  karbonhidrat?: number;
  yag?: number;
  lif?: number;
  seker?: number;
  sodyum?: number;
  potasyum?: number;
  kalsiyum?: number;
  demir?: number;
  besinDegerleri?: Record<string, number>;
  porsiyonlar?: { gram: number; aciklama: string }[];
};

type BesinAlani = { id: number; ad: string; birim: string };

type Ogun = {
  id: string;
  ad: string;
  mutfak?: string;
  ogunTuru?: string;
  veriTuru?: "usda" | "tahmini";
  gram: number;
  tarifId?: string;
  tarifPorsiyon?: number;
  kalori: number;
  protein: number;
  karbonhidrat: number;
  yag: number;
  lif?: number;
  seker?: number;
  sodyum?: number;
  potasyum?: number;
  kalsiyum?: number;
  demir?: number;
};

function hasRequiredMacros(
  food: Yemek | null
): food is Yemek & Required<Pick<Yemek, "kalori" | "protein" | "karbonhidrat" | "yag">> {
  return Boolean(
    food &&
      [food.kalori, food.protein, food.karbonhidrat, food.yag].every(
        (value) => typeof value === "number" && Number.isFinite(value)
      )
  );
}

const MUTFAK_TARIFLERI = "Mutfak tarifleri";
const tarifYemekleri: Yemek[] = recipes.map((recipe) => {
  const nutrition = recipeNutritionById.get(recipe.id)!;
  return {
    id: "recipe-" + recipe.id, tarifId: recipe.id, ad: recipe.title,
    mutfak: MUTFAK_TARIFLERI, kategori: recipe.category,
    etiketler: [recipe.cuisine, ...recipe.ingredients.map(i => i.name)],
    veriTuru: "tahmini", ...nutrition,
  };
});
const tarifYemekById = new Map(tarifYemekleri.map(y => [y.tarifId, y]));
const yemekler = [...tarifYemekleri, ...yemekKatalogu.besinler as Yemek[]];
const usdaBesinAlanlari = yemekKatalogu.bilgi.usdaBesinAlanlari as BesinAlani[];

const GUNLUK_HEDEF = 2200;
const KAYIT_ANAHTARI = "@iyi-yasam/beslenme-v1";
const OGUN_TURLERI = ["Kahvaltı", "Öğle", "Akşam", "Ara öğün"] as const;

const sayi = (deger: number) => Math.round(deger * 10) / 10;

function isOptionalNutritionValue(value: unknown) {
  return value === undefined || (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0
  );
}

function bugununAnahtari() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isOgun(value: unknown): value is Ogun {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.ad === "string" &&
    typeof record.gram === "number" &&
    record.gram > 0 &&
    record.gram <= 5000 &&
    (record.tarifId === undefined || (
      typeof record.tarifId === "string" && typeof record.tarifPorsiyon === "number" &&
      Number.isFinite(record.tarifPorsiyon) && record.tarifPorsiyon > 0 && record.tarifPorsiyon <= 24
    )) &&
    (record.ogunTuru === undefined ||
      OGUN_TURLERI.includes(record.ogunTuru as (typeof OGUN_TURLERI)[number])) &&
    ["kalori", "protein", "karbonhidrat", "yag"].every(
      (key) =>
        typeof record[key] === "number" &&
        Number.isFinite(record[key]) &&
        record[key] >= 0
    ) &&
    ["lif", "seker", "sodyum", "potasyum", "kalsiyum", "demir"].every(
      (key) => isOptionalNutritionValue(record[key])
    )
  );
}

export default function BeslenmeEkrani() {
  const {tarif} = useLocalSearchParams<{tarif?:string}>();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const jumpToTarif = useRef(false);
  const [arama, setArama] = useState("");
  const [tarifPorsiyon,setTarifPorsiyon] = useState("1");
  const [sonucLimit,setSonucLimit] = useState(30);
  const [seciliYemek, setSeciliYemek] = useState<Yemek | null>(null);
  const [besinDetaylariAcik, setBesinDetaylariAcik] = useState(false);
  const [gram, setGram] = useState("100");
  const [ogunTuru, setOgunTuru] = useState<(typeof OGUN_TURLERI)[number]>("Öğle");
  const [seciliMutfak, setSeciliMutfak] = useState("Tümü");
  const [ogunler, setOgunler] = useState<Ogun[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [storageBaseKey, setStorageBaseKey] = useState(KAYIT_ANAHTARI);

  const bugun = bugununAnahtari();

  useEffect(() => {
    if (typeof tarif !== "string") return;
    const item=tarifYemekById.get(tarif);
    if (!item) return;
    const timer = setTimeout(() => {
      jumpToTarif.current=true;
      setSeciliYemek(item);setArama(item.ad);setTarifPorsiyon("1");setSeciliMutfak(MUTFAK_TARIFLERI);setBesinDetaylariAcik(false);
    },0);
    return () => clearTimeout(timer);
  }, [tarif]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const key = await accountStorageKey(KAYIT_ANAHTARI);
        const todayKey = `${key}/${bugun}`;
        if (key.endsWith("/account-guest")) {
          const legacyKey = `${KAYIT_ANAHTARI}/${bugun}`;
          const existing = await AsyncStorage.getItem(todayKey);
          const legacy = existing === null
            ? await AsyncStorage.getItem(legacyKey)
            : null;
          if (legacy !== null) {
            await AsyncStorage.setItem(todayKey, legacy);
            await AsyncStorage.removeItem(legacyKey);
          }
        }
        const saved = await AsyncStorage.getItem(todayKey);
        const parsed: unknown = saved ? JSON.parse(saved) : [];
        if (!Array.isArray(parsed) || !parsed.every(isOgun)) {
          throw new Error("Öğün kayıtları beklenen biçimde değil.");
        }
        const normalized = parsed.map((ogun) => ({
          ...ogun,
          ogunTuru: ogun.ogunTuru || "Ara öğün",
        }));
        if (active) {
          setStorageBaseKey(key);
          setOgunler(normalized);
          setLoadState("ready");
        }
      } catch {
        if (active) {
          setLoadState("error");
          setFeedback("Bugünkü öğün kayıtları yüklenemedi. Yeniden deneyin.");
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [bugun, loadAttempt]);

const sonuclar = useMemo(() => {
  const sorgu = arama.trim();

  if ((sorgu.length < 2 && seciliMutfak !== MUTFAK_TARIFLERI) || seciliYemek) {
    return [];
  }

  return yemekler
    .filter((yemek) => {
      const mutfakUygun =
        seciliMutfak === "Tümü" || yemek.mutfak === seciliMutfak;
      const aranabilirMetin = [
        yemek.ad,
        yemek.mutfak,
        yemek.kategori,
        ...yemek.etiketler,
      ].join(" ");
      return mutfakUygun && (sorgu.length < 2 || yemekAdiEslesir(aranabilirMetin, sorgu));
    });
}, [arama, seciliYemek, seciliMutfak]);

  const selectedRecipe = seciliYemek?.tarifId ? recipeById.get(seciliYemek.tarifId) : undefined;
  const porsiyonMiktari = Number(tarifPorsiyon.replace(",", "."));
  const miktar = selectedRecipe ? recipeNutritionById.get(selectedRecipe.id)!.inputGrams * porsiyonMiktari : Number(gram.replace(",", "."));

  const hesap = useMemo(() => {
    if (
      !hasRequiredMacros(seciliYemek) ||
      !Number.isFinite(miktar) ||
      miktar <= 0 ||
      miktar > 5000
    ) {
      return null;
    }

    if (selectedRecipe) {
      if (!Number.isFinite(porsiyonMiktari) || porsiyonMiktari < 0.1 || porsiyonMiktari > 24) return null;
      const nutrition=calculateRecipeNutrition(selectedRecipe,porsiyonMiktari);
      return {
        kalori:sayi(nutrition.kalori), protein:sayi(nutrition.protein),
        karbonhidrat:sayi(nutrition.karbonhidrat), yag:sayi(nutrition.yag),
        lif:nutrition.lif===undefined?undefined:sayi(nutrition.lif),
        seker:nutrition.seker===undefined?undefined:sayi(nutrition.seker),
        sodyum:nutrition.sodyum===undefined?undefined:sayi(nutrition.sodyum),
        potasyum:nutrition.potasyum===undefined?undefined:sayi(nutrition.potasyum),
        kalsiyum:nutrition.kalsiyum===undefined?undefined:sayi(nutrition.kalsiyum),
        demir:nutrition.demir===undefined?undefined:sayi(nutrition.demir),
      };
    }
    const carpan = miktar / 100;

    return {
      kalori: sayi(seciliYemek.kalori * carpan),
      protein: sayi(seciliYemek.protein * carpan),
      karbonhidrat: sayi(seciliYemek.karbonhidrat * carpan),
      yag: sayi(seciliYemek.yag * carpan),
      lif: seciliYemek.lif === undefined
        ? undefined
        : sayi(seciliYemek.lif * carpan),
      seker: seciliYemek.seker === undefined
        ? undefined
        : sayi(seciliYemek.seker * carpan),
      sodyum: seciliYemek.sodyum === undefined
        ? undefined
        : sayi(seciliYemek.sodyum * carpan),
      potasyum: seciliYemek.potasyum === undefined
        ? undefined
        : sayi(seciliYemek.potasyum * carpan),
      kalsiyum: seciliYemek.kalsiyum === undefined
        ? undefined
        : sayi(seciliYemek.kalsiyum * carpan),
      demir: seciliYemek.demir === undefined
        ? undefined
        : sayi(seciliYemek.demir * carpan),
    };
  }, [seciliYemek, miktar, selectedRecipe, porsiyonMiktari]);

  const toplam = useMemo(
    () =>
      ogunler.reduce(
        (t, o) => ({
          kalori: t.kalori + o.kalori,
          protein: t.protein + o.protein,
          karbonhidrat: t.karbonhidrat + o.karbonhidrat,
          yag: t.yag + o.yag,
          lif: t.lif + (o.lif || 0),
          seker: t.seker + (o.seker || 0),
          sodyum: t.sodyum + (o.sodyum || 0),
          potasyum: t.potasyum + (o.potasyum || 0),
          kalsiyum: t.kalsiyum + (o.kalsiyum || 0),
          demir: t.demir + (o.demir || 0),
        }),
        {
          kalori: 0,
          protein: 0,
          karbonhidrat: 0,
          yag: 0,
          lif: 0,
          seker: 0,
          sodyum: 0,
          potasyum: 0,
          kalsiyum: 0,
          demir: 0,
        }
      ),
    [ogunler]
  );

  function yemekSec(yemek: Yemek) {
    setSeciliYemek(yemek);
    setBesinDetaylariAcik(false);
    setArama(yemek.ad);
    setGram("100");
    setTarifPorsiyon("1");
    Keyboard.dismiss();
  }

  function temizle() {
    setSeciliYemek(null);
    setBesinDetaylariAcik(false);
    setArama("");
    setGram("100");
    setTarifPorsiyon("1");
  }

  async function ogunEkle() {
    if (!seciliYemek || !hesap || saving || loadState !== "ready") return;
    const veriTuru: NonNullable<Ogun["veriTuru"]> =
      seciliYemek.veriTuru === "tahmini" ? "tahmini" : "usda";
    const yeniOgunler = [
      ...ogunler,
      {
        id: `${Date.now()}-${Math.random()}`,
        ad: seciliYemek.ad,
        mutfak: seciliYemek.mutfak,
        veriTuru,
        ogunTuru,
        gram: sayi(miktar),
        ...(selectedRecipe ? {tarifId:selectedRecipe.id, tarifPorsiyon:porsiyonMiktari}:{}),
        ...hesap,
      },
    ];

    setSaving(true);
    setFeedback("");
    try {
      await AsyncStorage.setItem(
        `${storageBaseKey}/${bugun}`,
        JSON.stringify(yeniOgunler)
      );
      setOgunler(yeniOgunler);
      temizle();
      setFeedback("Öğün bugünkü günlüğe kaydedildi.");
    } catch {
      setFeedback("Öğün kaydedilemedi. Depolama alanını kontrol edip tekrar dene.");
    } finally {
      setSaving(false);
    }
  }

  async function ogunSil(id: string) {
    if (saving || loadState !== "ready") return;
    const yeniListe = ogunler.filter((ogun) => ogun.id !== id);
    setSaving(true);
    setFeedback("");
    try {
      await AsyncStorage.setItem(
        `${storageBaseKey}/${bugun}`,
        JSON.stringify(yeniListe)
      );
      setOgunler(yeniListe);
      setFeedback("Öğün kaydı silindi.");
    } catch {
      setFeedback("Öğün kaydı silinemedi. Tekrar deneyin.");
    } finally {
      setSaving(false);
    }
  }

  function silmeOnayi(id: string) {
    if (Platform.OS === "web") {
      if (globalThis.confirm("Bu öğün kaydını silmek istiyor musun?")) {
        void ogunSil(id);
      }
      return;
    }

    Alert.alert("Öğünü sil", "Bu öğün kaydını silmek istiyor musun?", [
      { text: "Vazgeç", style: "cancel" },
      { text: "Sil", style: "destructive", onPress: () => void ogunSil(id) },
    ]);
  }

  const mutfaklar = [
    "Tümü",
    ...Array.from(new Set(yemekler.map((yemek) => yemek.mutfak))),
  ];
  const hizliSecimler = [
    "Mercimek çorbası",
    "Bulgur pilavı (az yağlı referans)",
    "Derisiz tavuk göğsü (pişmiş)",
    "Humus",
    "Tavuklu ramen",
    "Deniz ürünlü paella",
  ]
    .map((ad) => yemekler.find((yemek) => yemek.ad === ad))
    .filter((yemek): yemek is Yemek => Boolean(yemek));

  const kalan = Math.max(
    0,
    GUNLUK_HEDEF - toplam.kalori
  );

  const ilerleme = Math.min(
    100,
    (toplam.kalori / GUNLUK_HEDEF) * 100
  );

  return (
    <SafeAreaView style={styles.safe}><AppBackdrop/>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={() => router.back()}>
          <Text style={styles.geri}>← Geri</Text>
        </Pressable>

        <View style={styles.nutritionHero}>
          <Text style={styles.nutritionEyebrow}>GÜNLÜK BESLENME MERKEZİ</Text>
          <Text style={styles.nutritionTitle}>🥗 Dengeli beslenme, adım adım.</Text>
          <Text style={styles.nutritionBody}>Öğünlerini kaydet, besin değerlerini incele ve yeni tarifler keşfet.</Text>
          <View style={styles.nutritionHeroStats}>
            <View><Text style={styles.nutritionStatValue}>{ogunler.length}</Text><Text style={styles.nutritionStatLabel}>Öğün kaydı</Text></View>
            <View><Text style={styles.nutritionStatValue}>{Math.round(toplam.kalori)}</Text><Text style={styles.nutritionStatLabel}>Bugünkü kcal</Text></View>
            <View><Text style={styles.nutritionStatValue}>{Math.round(toplam.protein)} g</Text><Text style={styles.nutritionStatLabel}>Protein</Text></View>
          </View>
        </View>
        <Text style={styles.baslik}>Beslenme günlüğü</Text>
        <Text style={styles.altBaslik}>
          Türk mutfağından ve dünyadan yemekleri ara, porsiyonunu ekle ve
          günlük besin değerlerini takip et.
        </Text>

        {feedback ? (
          <View
            accessibilityRole="alert"
            style={[
              styles.feedback,
              loadState === "error" ||
              feedback.includes("kaydedilemedi") ||
              feedback.includes("silinemedi")
                ? styles.feedbackError
                : styles.feedbackSuccess,
            ]}
          >
            <Text style={styles.feedbackText}>{feedback}</Text>
          </View>
        ) : null}

        <View style={styles.kart}>
          <Text style={styles.kucuk}>BUGÜNKÜ KALORİN</Text>
          <Text style={styles.buyuk}>
            {Math.round(toplam.kalori)}
            <Text style={styles.birim}> / {GUNLUK_HEDEF} kcal</Text>
          </Text>

          <View style={styles.cubuk}>
            <View
              style={[
                styles.doluluk,
                { width: `${ilerleme}%` },
              ]}
            />
          </View>

          <Text style={styles.kalan}>
            {Math.round(kalan)} kcal kaldı
          </Text>

          <View style={styles.makrolar}>
            <View style={styles.makroKart}>
              <Text style={styles.makroEtiket}>PROTEİN</Text>
              <Text style={styles.makroDeger}>{sayi(toplam.protein)} g</Text>
            </View>
            <View style={styles.makroKart}>
              <Text style={styles.makroEtiket}>KARBONHİDRAT</Text>
              <Text style={styles.makroDeger}>{sayi(toplam.karbonhidrat)} g</Text>
            </View>
            <View style={styles.makroKart}>
              <Text style={styles.makroEtiket}>YAĞ</Text>
              <Text style={styles.makroDeger}>{sayi(toplam.yag)} g</Text>
            </View>
          </View>
          <View style={styles.mikroSatiri}>
            <Text style={styles.mikroDeger}>Lif {sayi(toplam.lif)} g</Text>
            <Text style={styles.mikroAyirici}>·</Text>
            <Text style={styles.mikroDeger}>Şeker {sayi(toplam.seker)} g</Text>
            <Text style={styles.mikroAyirici}>·</Text>
            <Text style={styles.mikroDeger}>Sodyum {Math.round(toplam.sodyum)} mg</Text>
          </View>
          {ogunler.some(o=>[o.lif,o.seker,o.sodyum,o.potasyum,o.kalsiyum,o.demir].some(v=>v===undefined))&&<Text style={styles.hesapKaynak}>Bazı öğünlerde mikro besin verisi eksiktir; aşağıdaki ve yukarıdaki toplamlar yalnızca bilinen değerleri içerir.</Text>}
          <Text style={styles.mikroAltSatir}>
            Potasyum {Math.round(toplam.potasyum)} mg · Kalsiyum{" "}
            {Math.round(toplam.kalsiyum)} mg · Demir {sayi(toplam.demir)} mg
          </Text>
        </View>

        <Pressable accessibilityRole="button" onPress={() => router.push("/tarifler")} style={{ backgroundColor: "#0F766E", borderRadius: 18, padding: 18, marginTop: 14, marginBottom: 12 }}><Text style={{ color: "#FFFFFF", fontSize: 19, fontWeight: "800" }}>Tarif kütüphanesi →</Text><Text style={{ color: "#CCFBF1", marginTop: 6 }}>Tarif seç, elindeki malzemeleri eşleştir ve alışveriş listeni oluştur.</Text></Pressable>

        <Text style={styles.bolum}>🍽️ Öğün türü</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {OGUN_TURLERI.map((tur) => (
            <Pressable
              key={tur}
              accessibilityRole="button"
              accessibilityState={{ selected: ogunTuru === tur }}
              onPress={() => setOgunTuru(tur)}
              style={[styles.chip, ogunTuru === tur && styles.chipSelected]}
            >
              <Text
                style={[
                  styles.chipText,
                  ogunTuru === tur && styles.chipTextSelected,
                ]}
              >
                {tur}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.bolum}>🔍 Yiyecek ara</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {mutfaklar.map((mutfak) => (
            <Pressable
              key={mutfak}
              accessibilityRole="button"
              accessibilityState={{ selected: seciliMutfak === mutfak }}
              onPress={() => {setSeciliMutfak(mutfak);setSonucLimit(30);setSeciliYemek(null);setArama("");}}
              style={[
                styles.chip,
                seciliMutfak === mutfak && styles.chipSelected,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  seciliMutfak === mutfak && styles.chipTextSelected,
                ]}
              >
                {mutfak}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <TextInput
          style={styles.input}
          placeholder="Örn. mercimek çorbası, suşi, humus..."
          placeholderTextColor="#94A3B8"
          value={arama}
          accessibilityLabel="Yiyecek ara"
          onChangeText={(metin) => {
            setArama(metin);
            setSeciliYemek(null);
            setSonucLimit(30);
          }}
        />

        {arama.trim().length < 2 && seciliMutfak !== MUTFAK_TARIFLERI && !seciliYemek && (
          <View style={styles.hizliAlan}>
            <Text style={styles.hizliBaslik}>Sık eklenenler</Text>
            <View style={styles.hizliGrid}>
              {hizliSecimler.map((yemek) => (
                <Pressable
                  key={yemek.id}
                  accessibilityRole="button"
                  onPress={() => yemekSec(yemek)}
                  style={styles.hizliKart}
                >
                  <Text style={styles.hizliYemek}>{yemek.ad}</Text>
                  <Text style={styles.hizliDetay}>
                    {yemek.kalori} kcal / 100 g
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {!seciliYemek && (arama.trim().length >= 2 || seciliMutfak === MUTFAK_TARIFLERI) && (
          <View style={styles.sonucKutusu}>
            <Text style={styles.sonucBaslik}>
              {sonuclar.length > 0
                ? (seciliMutfak === MUTFAK_TARIFLERI ? sonuclar.length + " mutfak tarifi" : "Eşleşen yemekler")
                : "Yemek bulunamadı"}
            </Text>

            {sonuclar.slice(0,sonucLimit).map((yemek) => (
              <Pressable
                key={yemek.id}
                style={styles.sonuc}
                onPress={() => yemekSec(yemek)}
              >
                {yemek.tarifId && <RecipePhoto id={yemek.tarifId} size={56}/>}
                <View style={{ flex: 1 }}>
                  <Text style={styles.yemekAdi}>
                    {yemek.ad}
                  </Text>
                  <Text style={styles.yemekKalori}>
                    {yemek.mutfak === "Genel besinler"
                      ? yemek.kategori
                      : `${yemek.mutfak} · ${yemek.kategori}`}{" "}
                    · {yemek.tarifId ? "1 porsiyon" : "100 g"} ·{" "}
                    {yemek.kalori === undefined
                      ? "besin değeri yok"
                      : `${yemek.tarifId ? Math.round(yemek.kalori) : yemek.kalori} kcal`}
                    {yemek.veriTuru === "tahmini" ? " · tahmini" : ""}
                  </Text>
                  <Text style={styles.resultMacros}>
                    P {yemek.protein===undefined?"—":sayi(yemek.protein)} g · K {yemek.karbonhidrat===undefined?"—":sayi(yemek.karbonhidrat)} g · Y {yemek.yag===undefined?"—":sayi(yemek.yag)} g
                  </Text>
                </View>
                <Text style={styles.arti}>＋</Text>
              </Pressable>
            ))}
            {sonucLimit<sonuclar.length&&<Pressable style={styles.buton} onPress={()=>setSonucLimit(n=>n+30)}><Text style={styles.butonYazi}>Daha fazla göster ({sonuclar.length-sonucLimit} kaldı)</Text></Pressable>}
          </View>
        )}

        {seciliYemek && (
          <View style={styles.kart} onLayout={(event) => {
            if (jumpToTarif.current && selectedRecipe) {
              jumpToTarif.current=false;
              scrollRef.current?.scrollTo({y:event.nativeEvent.layout.y,animated:true});
            }
          }}>
            {selectedRecipe&&<RecipePhoto id={selectedRecipe.id} size={96}/>}
            <Text style={styles.secimBaslik}>
              {seciliYemek.ad}
            </Text>

            <Pressable onPress={temizle}>
              <Text style={styles.degistir}>
                Başka yemek seç
              </Text>
            </Pressable>

            <Text style={styles.etiket}>
              {selectedRecipe ? "Kaç porsiyon yedin?" : "Kaç gram yedin?"}
            </Text>

            <TextInput
              style={styles.input}
              value={selectedRecipe?tarifPorsiyon:gram}
              onChangeText={selectedRecipe?setTarifPorsiyon:setGram}
              keyboardType="decimal-pad"
              placeholder={selectedRecipe?"Örn: 1,5":"Örn: 200"}
              maxLength={6}
            />

            {(!Number.isFinite(miktar) || miktar <= 0 || miktar > 5000 || (selectedRecipe && (porsiyonMiktari<0.1 || porsiyonMiktari>24))) ? (
              <Text style={styles.inputError}>
                {selectedRecipe?"Geçerli bir porsiyon miktarı gir (0,1–24; en fazla 5 kg malzeme karşılığı).":"1 ile 5.000 gram arasında geçerli bir miktar gir."}
              </Text>
            ) : null}

            {selectedRecipe&&<Text style={styles.hesapKaynak}>1 porsiyon, tarifin {selectedRecipe.servings} kişilik malzeme listesinin 1/{selectedRecipe.servings} payıdır. İstersen yarım porsiyon için 0,5 yaz.</Text>}
            {hesap && (
              <View style={styles.hesapKutusu}>
                <Text style={styles.hesapKalori}>
                  {hesap.kalori} kcal
                </Text>

                <Text style={styles.hesapMakro}>
                  Protein: {hesap.protein} g
                </Text>
                <Text style={styles.hesapMakro}>
                  Karbonhidrat: {hesap.karbonhidrat} g
                </Text>
                <Text style={styles.hesapMakro}>
                  Yağ: {hesap.yag} g
                </Text>
                <Text style={styles.hesapMikro}>
                  Lif: {hesap.lif ?? "—"} g · Şeker: {hesap.seker ?? "—"} g
                </Text>
                <Text style={styles.hesapMikro}>
                  Sodyum: {hesap.sodyum === undefined ? "—" : `${Math.round(hesap.sodyum)} mg`}
                  {hesap.potasyum === undefined
                    ? ""
                    : ` · Potasyum: ${Math.round(hesap.potasyum)} mg`}
                </Text>
                <Text style={styles.hesapMikro}>
                  Kalsiyum: {hesap.kalsiyum === undefined ? "—" : `${Math.round(hesap.kalsiyum)} mg`}
                  {hesap.demir === undefined
                    ? ""
                    : ` · Demir: ${sayi(hesap.demir)} mg`}
                </Text>
                <Text style={styles.hesapKaynak}>
                  {selectedRecipe ? "Tarifin malzeme gramlarından hesaplanan tahmin; gerçek pişmiş ağırlık değildir." : seciliYemek.veriTuru === "tahmini"
                    ? "tarif varsayımına dayalı tahmini değer / 100 g"
                    : "USDA FNDDS kaynak değeri / 100 g"}
                </Text>
                {seciliYemek.besinDegerleri &&
                  Object.keys(seciliYemek.besinDegerleri).length > 0 && (
                    <>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ expanded: besinDetaylariAcik }}
                        onPress={() =>
                          setBesinDetaylariAcik((isOpen) => !isOpen)
                        }
                        style={styles.nutrientToggle}
                      >
                        <Text style={styles.nutrientToggleText}>
                          {besinDetaylariAcik
                            ? "Tüm besin değerlerini gizle"
                            : `65 USDA besin değerini göster (${miktar} g)`}
                        </Text>
                      </Pressable>
                      {besinDetaylariAcik && (
                        <View style={styles.nutrientDetails}>
                          {usdaBesinAlanlari.map((field) => {
                            const value =
                              seciliYemek.besinDegerleri?.[String(field.id)];
                            if (value === undefined) return null;
                            const adjustedValue = Number(
                              ((value * miktar) / 100).toFixed(3)
                            ).toLocaleString("tr-TR");
                            return (
                              <View key={field.id} style={styles.nutrientRow}>
                                <Text style={styles.nutrientName}>
                                  {field.ad}
                                </Text>
                                <Text style={styles.nutrientValue}>
                                  {adjustedValue} {field.birim}
                                </Text>
                              </View>
                            );
                          })}
                          {(seciliYemek.porsiyonlar || []).filter(
                            (portion) => portion.gram > 0
                          ).length > 0 && (
                            <View style={styles.servingDetails}>
                              <Text style={styles.nutrientSectionTitle}>
                                USDA porsiyon karşılıkları
                              </Text>
                              {seciliYemek.porsiyonlar
                                ?.filter((portion) => portion.gram > 0)
                                .map((portion, index) => (
                                  <Text
                                    key={`${portion.gram}-${index}`}
                                    style={styles.nutrientServing}
                                  >
                                    {portion.aciklama} · {portion.gram} g
                                  </Text>
                                ))}
                            </View>
                          )}
                        </View>
                      )}
                    </>
                  )}
              </View>
            )}
            {seciliYemek.veriTuru === "veri-yok" && (
              <Text style={styles.noNutritionNotice}>
                USDA kaynağında bu kayıt için besin değerleri yok. Tahmin
                eklenmediği için günlüğe kaydedilemiyor.
              </Text>
            )}

            <Pressable
              style={[
                styles.buton,
                (!hesap || saving || loadState !== "ready") && {
                  opacity: 0.5,
                },
              ]}
              disabled={!hesap || saving || loadState !== "ready"}
              onPress={() => void ogunEkle()}
            >
              <Text style={styles.butonYazi}>
                {saving ? "Kaydediliyor..." : "+ Günlüğüme Ekle"}
              </Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.bolum}>
          📋 Bugünkü Öğünlerim
        </Text>

        {loadState === "loading" ? (
          <View style={styles.bos}>
            <Text style={styles.bosYazi}>Kayıtlar yükleniyor...</Text>
          </View>
        ) : loadState === "error" ? (
          <View style={styles.bos}>
            <Text style={styles.bosYazi}>
              Kayıtlar açılamadı; bu oturumda değişiklikler kaydedilmeyecek.
            </Text>
            <Pressable
              style={styles.retryButton}
              onPress={() => setLoadAttempt((attempt) => attempt + 1)}
            >
              <Text style={styles.retryText}>Yeniden dene</Text>
            </Pressable>
          </View>
        ) : ogunler.length === 0 ? (
          <View style={styles.bos}>
            <Text style={styles.bosYazi}>
              Henüz yemek eklemedin.
            </Text>
          </View>
        ) : (
          OGUN_TURLERI.map((tur) => {
            const ogunGrubu = ogunler.filter(
              (ogun) => (ogun.ogunTuru || "Ara öğün") === tur
            );
            if (ogunGrubu.length === 0) return null;
            return (
              <View key={tur} style={styles.ogunGrubu}>
                <Text style={styles.ogunBaslik}>{tur}</Text>
                {ogunGrubu.map((ogun) => (
                  <View key={ogun.id} style={styles.ogun}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.yemekAdi}>{ogun.ad}</Text>
                      <Text style={styles.yemekKalori}>
                        {ogun.tarifPorsiyon===undefined?`${ogun.gram} g`:`${ogun.tarifPorsiyon} porsiyon`} · {ogun.kalori} kcal
                        {ogun.mutfak ? ` · ${ogun.mutfak}` : ""}
                        {ogun.veriTuru === "tahmini" ? " · tahmini" : ""}
                      </Text>
                      <Text style={styles.resultMacros}>
                        P {sayi(ogun.protein)} g · K {sayi(ogun.karbonhidrat)} g · Y {sayi(ogun.yag)} g
                        {ogun.lif === undefined ? "" : ` · Lif ${sayi(ogun.lif)} g`}
                      </Text>
                    </View>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${ogun.ad} kaydını sil`}
                      onPress={() => silmeOnayi(ogun.id)}
                      disabled={saving}
                    >
                      <Text style={styles.sil}>Sil</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            );
          })
        )}

        <Text style={styles.uyari}>
          Katalogda Türk yemekleri, temel besinler ve dünya mutfaklarından
          kayıtlar bulunur. USDA adları, kategorileri ve porsiyon açıklamaları
          otomatik çevrilmiştir; çeviride hata olabilir. FNDDS besin değerleri
          kaynak verisidir;
          &quot;tahmini&quot; işaretli yemeklerin makro ve mikro değerleri genel tarif
          varsayımlarıyla yaklaşık hesaplanmıştır, doğrulanmış ölçüm değildir.
          Kaynağın 65 besin alanı seçilen yemeğin ayrıntılarında bulunur.
          Genel katalog değerleri 100 g içindir; mutfak tarifleri porsiyon
          başına, listelenen malzemelerin gramajıyla hesaplanır. Marka, ek
          malzemeler ve pişirme yöntemine göre değişebilir.
          {` `}2200 kcal hedefi örnektir; kişisel veya tıbbi öneri değildir.
          Günlük kayıtlar bu cihazda saklanır. Tanı veya tedavi için sağlık
          uzmanına danışın.
        </Text>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  nutritionHero:{backgroundColor:"#12383D",padding:23,borderRadius:26,marginBottom:20},
  nutritionEyebrow:{color:"#5EEAD4",fontSize:10,fontWeight:"900",letterSpacing:1.2},
  nutritionTitle:{color:"#FFFFFF",fontSize:25,fontWeight:"900",marginTop:10},
  nutritionBody:{color:"#C6E7E1",fontSize:13,lineHeight:20,marginTop:9},
  nutritionHeroStats:{flexDirection:"row",justifyContent:"space-between",flexWrap:"wrap",gap:14,marginTop:22,paddingTop:16,borderTopWidth:1,borderTopColor:"#39646A"},
  nutritionStatValue:{color:"#FFFFFF",fontSize:21,fontWeight:"900"},
  nutritionStatLabel:{color:"#A8D7D0",fontSize:11,marginTop:5},

  safe: {
    flex: 1,
    backgroundColor:"#12383D",
  },
  keyboard: {
    flex: 1,
  },
  container: {
    padding: 20,
    paddingBottom: 50,
  },
  geri: {
    color:"#DDF4E8",
    fontWeight: "700",
    marginBottom: 20,
  },
  baslik: {
    fontSize: 28,
    fontWeight: "900",
    color:"#F5FFFC",
  },
  altBaslik: {
    color:"#D2E9E1",
    marginTop: 8,
    marginBottom: 24,
  },
  feedback: {
    borderRadius: 13,
    padding: 13,
    marginBottom: 14,
  },
  feedbackSuccess: {
    backgroundColor: "#E4F6F2",
  },
  feedbackError: {
    backgroundColor: "#FDECEC",
  },
  feedbackText: {
    color: "#365B58",
    fontSize: 13,
    lineHeight: 19,
  },
  kart: {
    borderWidth: 1,
    borderColor: "#CDE9E2",
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 22,
    marginBottom: 20,
  },
  kucuk: {
    color: "#526E66",
    fontSize: 12,
    fontWeight: "800",
  },
  buyuk: {
    fontSize: 34,
    fontWeight: "900",
    color: "#12383D",
    marginVertical: 12,
  },
  birim: {
    fontSize: 15,
    color: "#607D76",
  },
  cubuk: {
    height: 12,
    backgroundColor: "#CBDDD3",
    borderRadius: 20,
    overflow: "hidden",
  },
  doluluk: {
    height: "100%",
    backgroundColor: "#24665E",
    borderRadius: 20,
  },
  kalan: {
    marginTop: 10,
    color: "#24665E",
    fontWeight: "700",
  },
  makrolar: {
    flexDirection: "row",
    gap: 8,
    marginTop: 22,
  },
  makroKart: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "#F3F8F8",
    borderRadius: 13,
    padding: 11,
  },
  makroEtiket: {
    color: "#526E66",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  makroDeger: {
    color: "#12383D",
    fontSize: 15,
    fontWeight: "800",
    marginTop: 5,
  },
  mikroSatiri: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 7,
    marginTop: 14,
  },
  mikroDeger: {
    color: "#52677B",
    fontSize: 12,
    fontWeight: "600",
  },
  mikroAyirici: {
    color: "#9AACB8",
  },
  mikroAltSatir: {
    color: "#52677B",
    fontSize: 11,
    marginTop: 7,
  },
  hizliAlan: {
    marginTop: 2,
    marginBottom: 20,
  },
  hizliBaslik: {
    color:"#F5FFFC",
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 9,
  },
  hizliGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  hizliKart: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E3ECEE",
    borderRadius: 13,
    padding: 12,
  },
  hizliYemek: {
    color: "#12383D",
    fontSize: 12,
    fontWeight: "700",
  },
  hizliDetay: {
    color: "#24665E",
    fontSize: 10,
    marginTop: 5,
  },
  chipRow: {
    gap: 8,
    paddingBottom: 14,
  },
  chip: {
    borderWidth: 1,
    borderColor: "#CBDDD3",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    paddingVertical: 9,
    paddingHorizontal: 15,
    marginBottom: 2,
  },
  chipSelected: {
    borderColor: "#24665E",
    backgroundColor: "#E4F6F2",
  },
  chipText: {
    color: "#52677B",
    fontSize: 13,
    fontWeight: "700",
  },
  chipTextSelected: {
    color: "#24665E",
  },
  bolum: {
    fontSize: 19,
    fontWeight: "900",
    color:"#F5FFFC",
    marginBottom: 14,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBDDD3",
    borderRadius: 15,
    padding: 16,
    fontSize: 16,
    color: "#12383D",
    marginBottom: 12,
  },
  sonucKutusu: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    marginBottom: 20,
    padding: 12,
  },
  sonucBaslik: {
    color: "#526E66",
    fontWeight: "700",
    marginBottom: 10,
  },
  sonuc: {
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F4",
    flexDirection: "row",
    alignItems: "center",
  },
  yemekAdi: {
    color: "#12383D",
    fontWeight: "700",
    fontSize: 14,
  },
  yemekKalori: {
    color: "#526E66",
    marginTop: 5,
    fontSize: 12,
  },
  resultMacros: {
    color: "#52677B",
    marginTop: 5,
    fontSize: 11,
    lineHeight: 16,
  },
  arti: {
    color: "#24665E",
    fontSize: 25,
  },
  secimBaslik: {
    fontSize: 18,
    fontWeight: "900",
    color: "#12383D",
  },
  degistir: {
    color: "#24665E",
    marginTop: 8,
    marginBottom: 20,
  },
  etiket: {
    fontWeight: "700",
    color: "#12383D",
    marginBottom: 10,
  },
  inputError: {
    color: "#B42318",
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 10,
  },
  hesapKutusu: {
    backgroundColor: "#F0F9F8",
    padding: 18,
    borderRadius: 16,
    marginBottom: 15,
  },
  hesapKalori: {
    fontSize: 28,
    fontWeight: "900",
    color: "#24665E",
    marginBottom: 10,
  },
  hesapMakro: {
    color: "#475569",
    marginTop: 5,
  },
  hesapMikro: {
    color: "#52677B",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  hesapKaynak: {
    color: "#24665E",
    fontSize: 11,
    fontWeight: "700",
    marginTop: 12,
  },
  nutrientToggle: {
    marginTop: 14,
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: "#D8E9E4",
  },
  nutrientToggleText: {
    color: "#24665E",
    fontSize: 12,
    fontWeight: "900",
  },
  nutrientDetails: {
    paddingTop: 7,
  },
  nutrientRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#E0EEEA",
  },
  nutrientName: {
    flex: 1,
    color: "#52677B",
    fontSize: 11,
  },
  nutrientValue: {
    color: "#23433F",
    fontSize: 11,
    fontWeight: "800",
    textAlign: "right",
  },
  servingDetails: {
    marginTop: 12,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: "#D8E9E4",
  },
  nutrientSectionTitle: {
    color: "#23433F",
    fontSize: 12,
    fontWeight: "900",
    marginBottom: 5,
  },
  nutrientServing: {
    color: "#52677B",
    fontSize: 11,
    lineHeight: 17,
  },
  noNutritionNotice: {
    color: "#7A4B18",
    backgroundColor: "#FFF7E8",
    borderRadius: 12,
    padding: 12,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 14,
  },
  buton: {
    backgroundColor: "#24665E",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
  },
  butonYazi: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 16,
  },
  bos: {
    backgroundColor: "#FFFFFF",
    padding: 25,
    borderRadius: 18,
    marginBottom: 20,
  },
  bosYazi: {
    textAlign: "center",
    color: "#607D76",
  },
  retryButton: {
    marginTop: 14,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: "#24665E",
    alignSelf: "center",
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  ogun: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  ogunGrubu: {
    marginBottom: 16,
  },
  ogunBaslik: {
    color:"#F5FFFC",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 8,
  },
  sil: {
    color: "#DC2626",
    fontWeight: "800",
    marginLeft: 12,
  },
  uyari: {
    color: "#607D76",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 20,
  },
});

