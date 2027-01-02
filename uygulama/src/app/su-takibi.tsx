import { AppText as Text } from "../components/accessibility";
import { AppScreen } from "../components/app-ui";

import React, { useCallback, useEffect, useState } from "react";
import {KeyboardAvoidingView, StyleSheet, Platform} from "react-native";
import {View, ScrollView, Pressable, TextInput} from "../components/indigo-primitives";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  accountStorageKey,
  migrateLegacyGuestValue,
} from "../services/account-storage";

import { WaterBottle } from "../components/HealthArt";

const KAYIT_ANAHTARI = "@saglik/su-takibi-v1";
const BARDAK_ML = 250;
const VARSAYILAN_HEDEF = 2000;

function bugun() {
  const tarih = new Date();
  const yil = tarih.getFullYear();
  const ay = String(tarih.getMonth() + 1).padStart(2, "0");
  const gun = String(tarih.getDate()).padStart(2, "0");
  return `${yil}-${ay}-${gun}`;
}

type SuKaydi = {
  bardak: number;
  hedef: number;
  tarih: string;
};

function parseSuKaydi(serialized: string | null): SuKaydi | null {
  if (serialized === null) return null;

  const value: unknown = JSON.parse(serialized);
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Su takibi kaydı beklenen biçimde değil.");
  }
  const record = value as Record<string, unknown>;
  if (
    !Number.isSafeInteger(record.bardak) ||
    (record.bardak as number) < 0 ||
    !Number.isInteger(record.hedef) ||
    (record.hedef as number) < 250 ||
    (record.hedef as number) > 10000 ||
    typeof record.tarih !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(record.tarih)
  ) {
    throw new Error("Su takibi kaydı beklenen biçimde değil.");
  }

  return {
    bardak: record.bardak as number,
    hedef: record.hedef as number,
    tarih: record.tarih,
  };
}

export default function SuTakibi() {
  const [bardak, setBardak] = useState(0);
  const [hedef, setHedef] = useState(VARSAYILAN_HEDEF);
  const [hedefGirdisi, setHedefGirdisi] = useState(
    String(VARSAYILAN_HEDEF)
  );
  const [tarih, setTarih] = useState(bugun());
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const [loadError, setLoadError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [goalMessage, setGoalMessage] = useState("");
  const [feedback, setFeedback] = useState("");
  const [storageKey, setStorageKey] = useState(KAYIT_ANAHTARI);

  const readWaterRecord = useCallback(async () => {
    const key = await accountStorageKey(KAYIT_ANAHTARI);
    await migrateLegacyGuestValue(key, KAYIT_ANAHTARI);
    const serialized = await AsyncStorage.getItem(key);
    return { key, record: parseSuKaydi(serialized) };
  }, []);

  useEffect(() => {
    let active = true;
    readWaterRecord()
      .then(({ key, record }) => {
        if (!active) return;
        setStorageKey(key);
        if (record) {
          setHedef(record.hedef);
          setHedefGirdisi(String(record.hedef));
          if (record.tarih === bugun()) setBardak(record.bardak);
        }
        setLoadError("");
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(
          error instanceof Error ? error.message : "Su takibi okunamadı."
        );
        setLoadState("error");
      });
    return () => {
      active = false;
    };
  }, [loadAttempt, readWaterRecord]);

  useEffect(() => {
    if (loadState !== "ready") return;

    let current = true;
    AsyncStorage.setItem(
      storageKey,
      JSON.stringify({ tarih, bardak, hedef })
    ).then(() => {
      if (current) setFeedback("");
    }).catch(() => {
      if (current) setFeedback("Su takibi kaydedilemedi. Depolama alanını kontrol et.");
    });
    return () => { current = false; };
  }, [tarih, bardak, hedef, loadState, storageKey]);

  function bardakDegistir(degisim: number) {
    if (loadState !== "ready") return;
    const simdi = bugun();

    if (tarih !== simdi) {
      setTarih(simdi);
    }

    setBardak((previous) => Math.max(0, (tarih === simdi ? previous : 0) + degisim));
  }

  function hedefKaydet() {
    if (loadState !== "ready") return;
    const yeniHedef = Number(hedefGirdisi);

    if (
      !Number.isInteger(yeniHedef) ||
      yeniHedef < 250 ||
      yeniHedef > 10000
    ) {
      setGoalMessage("250 ile 10.000 ml arasında tam sayı gir.");
      return;
    }

    setHedef(yeniHedef);
    setHedefGirdisi(String(yeniHedef));
    setGoalMessage(`Günlük hedef ${yeniHedef.toLocaleString("tr-TR")} ml olarak ayarlandı.`);
  }

  const bugunkuBardak = tarih === bugun() ? bardak : 0;
  const toplam = bugunkuBardak * BARDAK_ML;
  const yuzde = Math.min(100, (toplam / hedef) * 100);

  return (
    <AppScreen style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()} style={styles.geri}>
          <Text style={styles.geriText}>‹ Geri</Text>
        </Pressable>

        {loadState === "loading" ? (
          <Text style={[styles.uyari,{color:"#D2E9E1"}]}>Su takibi yükleniyor...</Text>
        ) : loadState === "error" ? (
          <View style={styles.bilgiKarti}>
            <Text style={styles.bilgiBaslik}>Kayıtlar açılamadı</Text>
            <Text style={styles.uyari}>{loadError}</Text>
            <Pressable
              style={styles.kaydet}
              onPress={() => setLoadAttempt((attempt) => attempt + 1)}
            >
              <Text style={styles.kaydetYazi}>Yeniden dene</Text>
            </Pressable>
          </View>
        ) : null}


        <Text style={styles.baslik}>Su Takibi</Text>
        <Text style={styles.aciklama}>
          Günlük su tüketimini kolayca takip et.
        </Text>

        <View style={styles.kart}>
          <View style={styles.summary}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kartUst}>BUGÜN İÇİLEN SU</Text>

              <Text style={styles.miktar}>
                {toplam.toLocaleString("tr-TR")} ml
              </Text>

              <Text style={styles.hedef}>
                Günlük hedef: {hedef.toLocaleString("tr-TR")} ml
              </Text>
            </View>
            <WaterBottle percent={yuzde} />
          </View>

          <View accessibilityRole="progressbar" accessibilityLabel="Günlük su hedefi"
            accessibilityValue={{ min: 0, max: 100, now: Math.round(yuzde) }}
            style={styles.cubukArka}>
            <View
              style={[styles.cubuk, { width: `${yuzde}%` }]}
            />
          </View>

          <Text style={styles.yuzde}>
            %{Math.round(yuzde)} tamamlandı
          </Text>
        </View>

        <View style={styles.butonSatiri}>
          <Pressable
            style={[styles.buton, styles.azalt]}
            onPress={() => bardakDegistir(-1)}
            disabled={loadState !== "ready" || bugunkuBardak === 0}
          >
            <Text style={styles.azaltYazi}>− 1 Bardak</Text>
          </Pressable>

          <Pressable
            style={[styles.buton, styles.ekle]}
            onPress={() => bardakDegistir(1)}
            disabled={loadState !== "ready"}
          >
            <Text style={styles.ekleYazi}>+ 1 Bardak</Text>
          </Pressable>
        </View>

        <View style={styles.quickMetrics}>
          <View style={styles.quickMetricCard}><Text style={styles.quickMetricLabel}>BUGÜN</Text><Text style={styles.quickMetricValue}>{bugunkuBardak} bardak</Text><Text style={styles.quickMetricHint}>{toplam.toLocaleString("tr-TR")} ml içildi</Text></View>
          <View style={styles.quickMetricCard}><Text style={styles.quickMetricLabel}>KALAN HEDEF</Text><Text style={styles.quickMetricValue}>{Math.max(0,hedef-toplam).toLocaleString("tr-TR")} ml</Text><Text style={styles.quickMetricHint}>{Math.max(0,Math.ceil((hedef-toplam)/BARDAK_ML))} bardak kaldı</Text></View>
        </View>
        <View style={styles.bilgiKarti}>
          <Text style={styles.bilgiBaslik}>Bugünkü kayıt</Text>
          <Text style={styles.bilgiDeger}>
            {bugunkuBardak} bardak
          </Text>
          <Text style={styles.bilgiAlt}>
            1 bardak = 250 ml
          </Text>
        </View>

        <View style={styles.bilgiKarti}>
          <Text style={styles.bilgiBaslik}>
            Günlük hedefini düzenle
          </Text>

          <TextInput
            style={styles.input}
            value={hedefGirdisi}
            accessibilityLabel="Günlük su hedefi, mililitre"
            onChangeText={(value) => {
              setGoalMessage("");
              setHedefGirdisi(value);
            }}
            keyboardType="number-pad"
            placeholder="Örneğin 2000"
            maxLength={5}
            editable={loadState === "ready"}
          />

          <Pressable
            style={styles.kaydet}
            onPress={hedefKaydet}
            disabled={loadState !== "ready"}
          >
            <Text style={styles.kaydetYazi}>Hedefi Kaydet</Text>
          </Pressable>
          {feedback ? <Text accessibilityRole="alert" style={styles.uyari}>{feedback}</Text> : goalMessage ? (
            <Text accessibilityLiveRegion="polite" style={styles.bilgiAlt}>{goalMessage}</Text>
          ) : null}
        </View>

        <Text style={[styles.uyari,{color:"#D2E9E1"}]}>
          Bu ekran yalnızca kişisel takip amaçlıdır.
          Günlük su ihtiyacı kişiye ve sağlık durumuna göre değişir.
        </Text>
      </ScrollView>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  quickMetrics:{flexDirection:"row",gap:12,flexWrap:"wrap",marginBottom:14},
  quickMetricCard:{flex:1,minWidth:145,backgroundColor:"#F6FBF7",borderRadius:19,padding:17,borderWidth:1,borderColor:"#D8E9E5"},
  quickMetricLabel:{color:"#24665E",fontSize:10,fontWeight:"900",letterSpacing:1},
  quickMetricValue:{color:"#12383D",fontSize:22,fontWeight:"900",marginTop:9},
  quickMetricHint:{color:"#526E66",fontSize:11,marginTop:5},

  container: {
    flex: 1,
    backgroundColor:"#12383D",
  },
  keyboard: {
    flex: 1,
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 45,
  },
  geri: {
    marginBottom: 24,
  },
  geriText: {
    color:"#DDF4E8",
    fontSize: 17,
    fontWeight: "700",
  },
  baslik: {
    fontSize: 26,
    fontWeight: "900",
    color:"#F5FFFC",
  },
  aciklama: {
    color:"#D2E9E1",
    marginTop: 8,
    marginBottom: 24,
  },
  summary: { flexDirection: "row", alignItems: "center", gap: 8 },
  kart: {
    borderWidth: 1,
    borderColor: "#275B60",
    backgroundColor: "#12383D",
    padding: 20,
    borderRadius: 26,
    marginBottom: 20,
  },
  kartUst: {
    color: "#B5EAE4",
    fontSize: 12,
    fontWeight: "800",
  },
  miktar: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "900",
    marginTop: 15,
  },
  hedef: {
    color: "#E7F0FF",
    marginTop: 8,
  },
  cubukArka: {
    height: 12,
    backgroundColor: "#4DA8A8",
    borderRadius: 12,
    marginTop: 24,
    overflow: "hidden",
  },
  cubuk: {
    height: "100%",
    backgroundColor: "#B5EAE4",
  },
  yuzde: {
    color: "#FFFFFF",
    marginTop: 12,
    fontWeight: "700",
  },
  butonSatiri: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  buton: {
    flex: 1,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: "center",
  },
  azalt: {
    backgroundColor: "#E4F6F2",
  },
  ekle: {
    backgroundColor: "#1B5C56",
  },
  azaltYazi: {
    fontSize: 14,
    fontWeight: "800",
    color: "#24665E",
  },
  ekleYazi: {
    fontSize: 14,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  bilgiKarti: {
    backgroundColor: "#F6FBF7",
    padding: 22,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#EAF0F5",
  },
  bilgiBaslik: {
    fontSize: 17,
    fontWeight: "800",
    color: "#12383D",
    marginBottom: 12,
  },
  bilgiDeger: {
    fontSize: 27,
    fontWeight: "900",
    color: "#24665E",
  },
  bilgiAlt: {
    color: "#7C8CA1",
    marginTop: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: "#DDE6EC",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: "#12383D",
    marginBottom: 12,
  },
  kaydet: {
    backgroundColor: "#1B5C56",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  kaydetYazi: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  uyari: {
    color: "#8A9AAF",
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 12,
  },
});

