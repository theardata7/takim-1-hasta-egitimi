
import React, { useEffect, useMemo, useState } from "react";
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
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  aramaTerimleriOlustur,
  yemekAdiEslesir,
} from "../data/turkce-arama";
import { accountStorageKey } from "../services/account-storage";
import yemekVeritabani from "../data/yemek-veritabani.json";

type Yemek = {
  id: string;
  ad: string;
  kalori: number;
  protein: number;
  karbonhidrat: number;
  yag: number;
};

type Ogun = {
  id: string;
  ad: string;
  gram: number;
  kalori: number;
  protein: number;
  karbonhidrat: number;
  yag: number;
};

const yemekler = yemekVeritabani as Yemek[];

const GUNLUK_HEDEF = 2200;
const KAYIT_ANAHTARI = "@iyi-yasam/beslenme-v1";

const sayi = (deger: number) => Math.round(deger * 10) / 10;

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
    ["kalori", "protein", "karbonhidrat", "yag"].every(
      (key) =>
        typeof record[key] === "number" &&
        Number.isFinite(record[key]) &&
        record[key] >= 0
    )
  );
}

export default function BeslenmeEkrani() {
  const [arama, setArama] = useState("");
  const [seciliYemek, setSeciliYemek] = useState<Yemek | null>(null);
  const [gram, setGram] = useState("100");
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
        if (active) {
          setStorageBaseKey(key);
          setOgunler(parsed);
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

  if (sorgu.length < 2 || seciliYemek) {
    return [];
  }

  const terimler = aramaTerimleriOlustur(sorgu);

  return yemekler
    .filter((yemek) => {
      return terimler.some((terim) => yemekAdiEslesir(yemek.ad, terim));
    })
    .slice(0, 30);
}, [arama, seciliYemek]);

  const miktar = Number(gram.replace(",", "."));

  const hesap = useMemo(() => {
    if (
      !seciliYemek ||
      !Number.isFinite(miktar) ||
      miktar <= 0 ||
      miktar > 5000
    ) {
      return null;
    }

    const carpan = miktar / 100;

    return {
      kalori: sayi(seciliYemek.kalori * carpan),
      protein: sayi(seciliYemek.protein * carpan),
      karbonhidrat: sayi(seciliYemek.karbonhidrat * carpan),
      yag: sayi(seciliYemek.yag * carpan),
    };
  }, [seciliYemek, miktar]);

  const toplam = useMemo(
    () =>
      ogunler.reduce(
        (t, o) => ({
          kalori: t.kalori + o.kalori,
          protein: t.protein + o.protein,
          karbonhidrat: t.karbonhidrat + o.karbonhidrat,
          yag: t.yag + o.yag,
        }),
        { kalori: 0, protein: 0, karbonhidrat: 0, yag: 0 }
      ),
    [ogunler]
  );

  function yemekSec(yemek: Yemek) {
    setSeciliYemek(yemek);
    setArama(yemek.ad);
    setGram("100");
    Keyboard.dismiss();
  }

  function temizle() {
    setSeciliYemek(null);
    setArama("");
    setGram("100");
  }

  async function ogunEkle() {
    if (!seciliYemek || !hesap || saving || loadState !== "ready") return;
    const yeniOgunler = [
      ...ogunler,
      {
        id: `${Date.now()}-${Math.random()}`,
        ad: seciliYemek.ad,
        gram: miktar,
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

  const kalan = Math.max(
    0,
    GUNLUK_HEDEF - toplam.kalori
  );

  const ilerleme = Math.min(
    100,
    (toplam.kalori / GUNLUK_HEDEF) * 100
  );

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={() => router.back()}>
          <Text style={styles.geri}>← Geri</Text>
        </Pressable>

        <Text style={styles.baslik}>🥗 Akıllı Beslenme</Text>
        <Text style={styles.altBaslik}>
          Yemeğini bul, gramını yaz, gerisini bize bırak.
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
            <Text style={styles.makro}>
              Protein{"\n"}{sayi(toplam.protein)} g
            </Text>
            <Text style={styles.makro}>
              Karbonhidrat{"\n"}{sayi(toplam.karbonhidrat)} g
            </Text>
            <Text style={styles.makro}>
              Yağ{"\n"}{sayi(toplam.yag)} g
            </Text>
          </View>
        </View>

        <Text style={styles.bolum}>🔍 Ne yedin?</Text>

        <TextInput
          style={styles.input}
          placeholder="Örn. elma, tavuk, pirinç..."
          placeholderTextColor="#94A3B8"
          value={arama}
          onChangeText={(metin) => {
            setArama(metin);
            setSeciliYemek(null);
          }}
        />

        {!seciliYemek && arama.trim().length >= 2 && (
          <View style={styles.sonucKutusu}>
            <Text style={styles.sonucBaslik}>
              {sonuclar.length > 0
                ? "Eşleşen yemekler"
                : "Yemek bulunamadı"}
            </Text>

            {sonuclar.map((yemek) => (
              <Pressable
                key={yemek.id}
                style={styles.sonuc}
                onPress={() => yemekSec(yemek)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.yemekAdi}>
                    {yemek.ad}
                  </Text>
                  <Text style={styles.yemekKalori}>
                    100 g · {yemek.kalori} kcal
                  </Text>
                </View>
                <Text style={styles.arti}>＋</Text>
              </Pressable>
            ))}
          </View>
        )}

        {seciliYemek && (
          <View style={styles.kart}>
            <Text style={styles.secimBaslik}>
              {seciliYemek.ad}
            </Text>

            <Pressable onPress={temizle}>
              <Text style={styles.degistir}>
                Başka yemek seç
              </Text>
            </Pressable>

            <Text style={styles.etiket}>
              Kaç gram yedin?
            </Text>

            <TextInput
              style={styles.input}
              value={gram}
              onChangeText={setGram}
              keyboardType="decimal-pad"
              placeholder="Örn: 200"
              maxLength={6}
            />

            {Number.isFinite(miktar) && (miktar <= 0 || miktar > 5000) ? (
              <Text style={styles.inputError}>
                1 ile 5.000 gram arasında geçerli bir miktar gir.
              </Text>
            ) : null}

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
              </View>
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
          ogunler.map((ogun) => (
            <View key={ogun.id} style={styles.ogun}>
              <View style={{ flex: 1 }}>
                <Text style={styles.yemekAdi}>
                  {ogun.ad}
                </Text>
                <Text style={styles.yemekKalori}>
                  {ogun.gram} g · {ogun.kalori} kcal
                </Text>
              </View>

              <Pressable
                onPress={() => silmeOnayi(ogun.id)}
                disabled={saving}
              >
                <Text style={styles.sil}>Sil</Text>
              </Pressable>
            </View>
          ))
        )}

        <Text style={styles.uyari}>
          Besin değerleri USDA verilerinden alınan
          yaklaşık değerlerdir. Tarif ve pişirme
          yöntemine göre değişebilir. Günlük 2200 kcal
          hedefi yalnızca örnektir ve tıbbi öneri değildir.
          Günlük kayıtlar bu cihazda saklanır. Uygulama tanı
          veya tedavi önermez.
        </Text>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F4F8FA",
  },
  keyboard: {
    flex: 1,
  },
  container: {
    padding: 20,
    paddingBottom: 50,
  },
  geri: {
    color: "#087E80",
    fontWeight: "700",
    marginBottom: 20,
  },
  baslik: {
    fontSize: 28,
    fontWeight: "900",
    color: "#123047",
  },
  altBaslik: {
    color: "#64748B",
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
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 22,
    marginBottom: 20,
  },
  kucuk: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "800",
  },
  buyuk: {
    fontSize: 34,
    fontWeight: "900",
    color: "#123047",
    marginVertical: 12,
  },
  birim: {
    fontSize: 15,
    color: "#94A3B8",
  },
  cubuk: {
    height: 12,
    backgroundColor: "#E2E8F0",
    borderRadius: 20,
    overflow: "hidden",
  },
  doluluk: {
    height: "100%",
    backgroundColor: "#087E80",
    borderRadius: 20,
  },
  kalan: {
    marginTop: 10,
    color: "#087E80",
    fontWeight: "700",
  },
  makrolar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
  },
  makro: {
    color: "#475569",
    fontSize: 12,
    lineHeight: 22,
  },
  bolum: {
    fontSize: 19,
    fontWeight: "900",
    color: "#123047",
    marginBottom: 14,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE6EA",
    borderRadius: 15,
    padding: 16,
    fontSize: 16,
    color: "#123047",
    marginBottom: 12,
  },
  sonucKutusu: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    marginBottom: 20,
    padding: 12,
  },
  sonucBaslik: {
    color: "#64748B",
    fontWeight: "700",
    marginBottom: 10,
  },
  sonuc: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F4",
    flexDirection: "row",
    alignItems: "center",
  },
  yemekAdi: {
    color: "#123047",
    fontWeight: "700",
    fontSize: 14,
  },
  yemekKalori: {
    color: "#64748B",
    marginTop: 5,
    fontSize: 12,
  },
  arti: {
    color: "#087E80",
    fontSize: 25,
  },
  secimBaslik: {
    fontSize: 18,
    fontWeight: "900",
    color: "#123047",
  },
  degistir: {
    color: "#087E80",
    marginTop: 8,
    marginBottom: 20,
  },
  etiket: {
    fontWeight: "700",
    color: "#123047",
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
    color: "#087E80",
    marginBottom: 10,
  },
  hesapMakro: {
    color: "#475569",
    marginTop: 5,
  },
  buton: {
    backgroundColor: "#087E80",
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
    color: "#94A3B8",
  },
  retryButton: {
    marginTop: 14,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: "#087E80",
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
  sil: {
    color: "#DC2626",
    fontWeight: "800",
    marginLeft: 12,
  },
  uyari: {
    color: "#94A3B8",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 20,
  },
});
