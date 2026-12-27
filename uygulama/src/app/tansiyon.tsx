import { AppBackdrop } from "../components/app-ui";

import { Heart } from "../components/HealthArt";
import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  StyleSheet,
  Alert,
  Keyboard,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  accountStorageKey,
  migrateLegacyGuestValue,
} from "../services/account-storage";

type Olcum = {
  id: string;
  buyuk: number;
  kucuk: number;
  nabiz: number;
  tarih: string;
};

const KAYIT_ANAHTARI = "@saglik/tansiyon-v1";

function isOlcum(value: unknown): value is Olcum {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.buyuk === "number" &&
    Number.isInteger(record.buyuk) &&
    typeof record.kucuk === "number" &&
    Number.isInteger(record.kucuk) &&
    typeof record.nabiz === "number" &&
    Number.isInteger(record.nabiz) &&
    typeof record.tarih === "string" &&
    Number.isFinite(Date.parse(record.tarih))
  );
}

export default function TansiyonEkrani() {
  const [buyuk, setBuyuk] = useState("");
  const [kucuk, setKucuk] = useState("");
  const [nabiz, setNabiz] = useState("");
  const [olcumler, setOlcumler] = useState<Olcum[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const [loadError, setLoadError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  const readMeasurements = useCallback(async () => {
    const key = await accountStorageKey(KAYIT_ANAHTARI);
    await migrateLegacyGuestValue(key, KAYIT_ANAHTARI);
    const serialized = await AsyncStorage.getItem(key);
    if (serialized === null) return [];

    const records: unknown = JSON.parse(serialized);
    if (!Array.isArray(records) || !records.every(isOlcum)) {
      throw new Error("Ölçüm kayıtları beklenen biçimde değil.");
    }
    return records;
  }, []);

  async function saveMeasurements(records: Olcum[]) {
    const key = await accountStorageKey(KAYIT_ANAHTARI);
    await AsyncStorage.setItem(key, JSON.stringify(records));
  }

  useEffect(() => {
    let active = true;
    readMeasurements()
      .then((records) => {
        if (!active) return;
        setOlcumler(records);
        setLoadError("");
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "Ölçüm kayıtları okunamadı."
        );
        setLoadState("error");
      });
    return () => {
      active = false;
    };
  }, [loadAttempt, readMeasurements]);

  async function olcumKaydet() {
    if (loadState !== "ready" || kaydediliyor) return;

    const sistolik = Number(buyuk.trim());
    const diyastolik = Number(kucuk.trim());
    const kalpAtisi = Number(nabiz.trim());

    if (!buyuk.trim() || !kucuk.trim() || !nabiz.trim()) {
      Alert.alert("Eksik bilgi", "Lütfen üç alanı da doldur.");
      return;
    }

    if (
      !Number.isInteger(sistolik) ||
      !Number.isInteger(diyastolik) ||
      !Number.isInteger(kalpAtisi) ||
      sistolik < 50 ||
      diyastolik < 30 ||
      kalpAtisi < 20 ||
      sistolik > 300 ||
      diyastolik > 250 ||
      kalpAtisi > 250 ||
      sistolik <= diyastolik
    ) {
      Alert.alert(
        "Geçersiz değer",
        "Ölçüm cihazındaki değerleri tekrar kontrol et. Büyük değer küçük değerden yüksek olmalı."
      );
      return;
    }

    const simdi = new Date();

    const yeniOlcum: Olcum = {
      id: `${simdi.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
      buyuk: sistolik,
      kucuk: diyastolik,
      nabiz: kalpAtisi,
      tarih: simdi.toISOString(),
    };

    const yeniListe = [yeniOlcum, ...olcumler];

    setKaydediliyor(true);
    try {
      await saveMeasurements(yeniListe);
      setOlcumler(yeniListe);
      setBuyuk("");
      setKucuk("");
      setNabiz("");
      Keyboard.dismiss();
      Alert.alert("Kaydedildi", "Tansiyon ölçümün günlüğe eklendi.");
    } catch {
      Alert.alert("Hata", "Ölçüm kaydedilemedi. Tekrar dene.");
    } finally {
      setKaydediliyor(false);
    }
  }

  function olcumSil(id: string) {
    const sil = async () => {
      if (kaydediliyor || loadState !== "ready") return;
      setKaydediliyor(true);
      try {
        const yeniListe = olcumler.filter((olcum) => olcum.id !== id);
        await saveMeasurements(yeniListe);
        setOlcumler(yeniListe);
      } catch {
        Alert.alert("Hata", "Ölçüm silinemedi.");
      } finally {
        setKaydediliyor(false);
      }
    };

    if (Platform.OS === "web") {
      if (globalThis.confirm("Bu ölçüm kaydını silmek istiyor musun?")) {
        void sil();
      }
      return;
    }

    Alert.alert(
      "Ölçümü sil",
      "Bu ölçüm kaydını silmek istiyor musun?",
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: () => void sil(),
        },
      ]
    );
  }

  function tarihYaz(tarih: string) {
    return new Date(tarih).toLocaleString("tr-TR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <SafeAreaView style={styles.safe}><AppBackdrop/>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
    <ScrollView
      style={styles.sayfa}
      contentContainerStyle={styles.icerik}
      keyboardShouldPersistTaps="handled"
    >
      <TouchableOpacity
        style={styles.geriButonu}
        onPress={() => router.back()}
      >
        <Text style={styles.geriYazi}>← Geri</Text>
      </TouchableOpacity>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Heart size={60} />
        <Text style={[styles.baslik, { flex: 1 }]}>Tansiyon Günlüğü</Text>
      </View>
      <Text style={styles.aciklama}>
        Ölçümlerini kaydet, geçmiş değerlerini takip et.
      </Text>

      <View style={styles.overview}>
        <View style={styles.overviewItem}><Text style={styles.overviewLabel}>TOPLAM KAYIT</Text><Text style={styles.overviewValue}>{olcumler.length}</Text></View>
        <View style={styles.overviewItem}><Text style={styles.overviewLabel}>SON ÖLÇÜM</Text><Text style={styles.overviewValue}>{olcumler.length?olcumler[0].buyuk+"/"+olcumler[0].kucuk:"—"}</Text><Text style={styles.overviewHint}>mmHg</Text></View>
        <View style={styles.overviewItem}><Text style={styles.overviewLabel}>SON NABIZ</Text><Text style={styles.overviewValue}>{olcumler.length?olcumler[0].nabiz:"—"}</Text><Text style={styles.overviewHint}>atım/dk</Text></View>
      </View>

      <View style={styles.kart}>
        <Text style={styles.kartBaslik}>Yeni Ölçüm</Text>

        <Text style={styles.etiket}>Büyük Tansiyon (mmHg)</Text>
        <TextInput
          style={styles.input}
          placeholder="Örn: 120"
          placeholderTextColor="#94A3B8"
          keyboardType="number-pad"
          value={buyuk}
          onChangeText={setBuyuk}
          maxLength={3}
        />

        <Text style={styles.etiket}>Küçük Tansiyon (mmHg)</Text>
        <TextInput
          style={styles.input}
          placeholder="Örn: 80"
          placeholderTextColor="#94A3B8"
          keyboardType="number-pad"
          value={kucuk}
          onChangeText={setKucuk}
          maxLength={3}
        />

        <Text style={styles.etiket}>Nabız (atım/dk)</Text>
        <TextInput
          style={styles.input}
          placeholder="Örn: 75"
          placeholderTextColor="#94A3B8"
          keyboardType="number-pad"
          value={nabiz}
          onChangeText={setNabiz}
          maxLength={3}
        />

        <TouchableOpacity
          style={[
            styles.kaydetButonu,
            (loadState !== "ready" || kaydediliyor) && styles.pasifButon,
          ]}
          onPress={olcumKaydet}
          disabled={loadState !== "ready" || kaydediliyor}
        >
          <Text style={styles.kaydetYazi}>
            {kaydediliyor ? "Kaydediliyor..." : "Ölçümü Kaydet"}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.bolumBaslik}>
        Geçmiş Ölçümler ({olcumler.length})
      </Text>

      {loadState === "loading" ? (
        <Text style={[styles.bosMetin,{color:"#D2E9E1"}]}>Kayıtlar yükleniyor...</Text>
      ) : loadState === "error" ? (
        <View style={styles.bosKart}>
          <Text style={styles.bosMetin}>
            Ölçüm kayıtları açılamadı: {loadError}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => setLoadAttempt((attempt) => attempt + 1)}
          >
            <Text style={styles.retryText}>Yeniden dene</Text>
          </TouchableOpacity>
        </View>
      ) : olcumler.length === 0 ? (
        <View style={styles.bosKart}>
          <Text style={styles.bosIkon}>📋</Text>
          <Text style={styles.bosMetin}>
            Henüz ölçüm kaydı bulunmuyor.
          </Text>
        </View>
      ) : (
        olcumler.map((olcum) => (
          <View key={olcum.id} style={styles.olcumKart}>
            <View style={styles.olcumUst}>
              <Text style={styles.tarih}>{tarihYaz(olcum.tarih)}</Text>
              <TouchableOpacity
                onPress={() => olcumSil(olcum.id)}
                disabled={kaydediliyor}
              >
                <Text style={styles.silYazi}>Sil</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.degerSatiri}>
              <View style={styles.degerKutu}>
                <Text style={styles.deger}>{olcum.buyuk}</Text>
                <Text style={styles.degerEtiket}>Büyük</Text>
              </View>

              <Text style={styles.ayrac}>/</Text>

              <View style={styles.degerKutu}>
                <Text style={styles.deger}>{olcum.kucuk}</Text>
                <Text style={styles.degerEtiket}>Küçük</Text>
              </View>

              <View style={styles.nabizKutu}>
                <Text style={styles.nabizDeger}>♥ {olcum.nabiz}</Text>
                <Text style={styles.degerEtiket}>Nabız</Text>
              </View>
            </View>
          </View>
        ))
      )}

      <View style={styles.uyari}>
        <Text style={styles.uyariMetni}>
          Bu ekran yalnızca ölçüm kaydı tutmak içindir.
          Tıbbi değerlendirme veya teşhis yapmaz.
          Ölçümlerinle ilgili endişen varsa bir sağlık
          uzmanına başvur. Şiddetli göğüs ağrısı, nefes
          darlığı veya felç belirtilerinde acil yardım iste.
        </Text>
      </View>
    </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  overview:{flexDirection:"row",flexWrap:"wrap",gap:10,marginBottom:18},
  overviewItem:{flexGrow:1,flexBasis:140,backgroundColor:"#E4F5EF",borderRadius:17,padding:17,borderWidth:1,borderColor:"#C7E8DD"},
  overviewLabel:{color:"#24665E",fontSize:10,fontWeight:"900",letterSpacing:0.8},
  overviewValue:{color:"#12383D",fontSize:25,fontWeight:"900",marginTop:9},
  overviewHint:{color:"#58746E",fontSize:11,marginTop:3},

  safe: {
    flex: 1,
    backgroundColor:"#12383D",
  },
  keyboard: {
    flex: 1,
  },
  sayfa: {
    flex: 1,
    backgroundColor:"transparent",
  },
  icerik: {
    width: "100%",
    maxWidth: 900,
    alignSelf: "center",
    padding: 20,
    paddingTop: 20,
    paddingBottom: 50,
  },
  geriButonu: {
    marginBottom: 18,
  },
  geriYazi: {
    fontSize: 16,
    fontWeight: "700",
    color:"#DDF4E8",
  },
  baslik: {
    fontSize: 28,
    fontWeight: "800",
    color:"#F5FFFC",
    marginBottom: 8,
  },
  aciklama: {
    fontSize: 15,
    color:"#D2E9E1",
    marginBottom: 24,
    lineHeight: 22,
  },
  kart: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: "#CBDDD3",
  },
  kartBaslik: {
    fontSize: 20,
    fontWeight: "800",
    color: "#12383D",
    marginBottom: 18,
  },
  etiket: {
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#F3F8F3",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 17,
    color: "#12383D",
    marginBottom: 18,
  },
  kaydetButonu: {
    backgroundColor: "#24665E",
    paddingVertical: 16,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 4,
  },
  pasifButon: {
    opacity: 0.5,
  },
  kaydetYazi: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  bolumBaslik: {
    fontSize: 20,
    fontWeight: "800",
    color:"#F5FFFC",
    marginBottom: 14,
  },
  bosKart: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 30,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBDDD3",
  },
  bosIkon: {
    fontSize: 32,
    marginBottom: 12,
  },
  bosMetin: {
    fontSize: 14,
    color: "#526E66",
    textAlign: "center",
  },
  retryButton: {
    marginTop: 14,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: "#24665E",
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  olcumKart: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#CBDDD3",
  },
  olcumUst: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  tarih: {
    fontSize: 13,
    color: "#526E66",
  },
  silYazi: {
    fontSize: 14,
    fontWeight: "700",
    color: "#DC2626",
  },
  degerSatiri: {
    flexDirection: "row",
    alignItems: "center",
  },
  degerKutu: {
    alignItems: "center",
    minWidth: 68,
  },
  deger: {
    fontSize: 25,
    fontWeight: "800",
    color: "#12383D",
  },
  degerEtiket: {
    fontSize: 12,
    color: "#526E66",
    marginTop: 4,
  },
  ayrac: {
    fontSize: 23,
    color: "#607D76",
    marginHorizontal: 5,
  },
  nabizKutu: {
    alignItems: "center",
    marginLeft: "auto",
    backgroundColor: "#FFF1F2",
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  nabizDeger: {
    fontSize: 20,
    fontWeight: "800",
    color: "#E11D48",
  },
  uyari: {
    backgroundColor: "#E4F6F2",
    borderRadius: 14,
    padding: 16,
    marginTop: 22,
  },
  uyariMetni: {
    color: "#335B60",
    fontSize: 13,
    lineHeight: 20,
  },
});

