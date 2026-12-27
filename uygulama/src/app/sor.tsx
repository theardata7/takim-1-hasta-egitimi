import { AppBackdrop } from "../components/app-ui";

import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Constants from "expo-constants";
import { resolveApiBase } from "../services/api-base.cjs";
import { isEmergency } from "../ai/emergency.cjs";
import { onayIste } from "../lib/onay";
import { useResponsiveWidth } from "../hooks/use-responsive-width";

type Mesaj = {
  id: string;
  rol: "kullanici" | "asistan";
  metin: string;
  saat: string;
  hata?: boolean;
  yerel?: boolean;
};

type ApiDurumu = "kontrol" | "hazir" | "kapali";

function apiAdresiniAl() {
  return resolveApiBase({
    platform: Platform.OS,
    development: __DEV__,
    webUrl: process.env.EXPO_PUBLIC_WEB_API_URL,
    nativeUrl: process.env.EXPO_PUBLIC_API_URL,
    hostUri: Constants.expoConfig?.hostUri,
  }) + "/api/sor";
}

function durumAdresiniAl() {
  const apiUrl = apiAdresiniAl();
  return apiUrl.replace(/\/api\/sor$/, "/api/durum");
}

const ONERILER = [
  {
    emoji: "❤️",
    baslik: "Kalp Sağlığı",
    soru: "Kalp sağlığını korumak için neler yapılabilir?",
  },
  {
    emoji: "💊",
    baslik: "İlaç Bilgisi",
    soru: "İlaç kullanırken genel olarak nelere dikkat edilmeli?",
  },
  {
    emoji: "🥗",
    baslik: "Beslenme",
    soru: "Dengeli beslenmenin temel ilkeleri nelerdir?",
  },
  {
    emoji: "😴",
    baslik: "Uyku Düzeni",
    soru: "Daha kaliteli uyumak için neler yapılabilir?",
  },
];

function saatAl() {
  return new Date().toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

const ilkMesaj: Mesaj = {
  id: "hosgeldin",
  rol: "asistan",
  metin:
    "Merhaba! 👋 Ben sağlık bilgi asistanınım.\n\n" +
    "Sağlık konularındaki genel sorularını yanıtlamak ve " +
    "sağlık bilgilerini daha iyi anlamana yardımcı olmak için buradayım.\n\n" +
    "Bugün ne hakkında bilgi almak istersin?",
  saat: "",
};

export default function SorEkrani() {
  const { width } = useResponsiveWidth();
  const wide = width >= 850;
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([
    ilkMesaj,
  ]);
  const [girdi, setGirdi] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [apiDurumu, setApiDurumu] = useState<ApiDurumu>("kontrol");
  const [apiKontrolDenemesi, setApiKontrolDenemesi] = useState(0);

  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const mesajIdRef = useRef(0);
  const sendingRef = useRef(false);
  const requestEpoch = useRef(0);
  const [sonHata, setSonHata] = useState("");
  const [dogrulandi, setDogrulandi] = useState(false);

  useEffect(() => {
    let active = true;
    const epoch = requestEpoch.current;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    async function apiDurumunuKontrolEt() {
      try {
        const response = await fetch(durumAdresiniAl(), {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = await response.json();
        if (active && epoch === requestEpoch.current) setApiDurumu(response.ok && data?.basarili ? "hazir" : "kapali");
      } catch {
        if (active && epoch === requestEpoch.current) setApiDurumu("kapali");
      } finally {
        clearTimeout(timeout);
      }
    }

    void apiDurumunuKontrolEt();
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [apiKontrolDenemesi]);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({
      animated: true,
    });
  }, [mesajlar, yukleniyor]);

  function mesajGonder(hazirSoru?: string) {
    const metin = (hazirSoru ?? girdi).trim();
    const acilDurum = isEmergency(metin);

    if (
      !metin ||
      yukleniyor || sendingRef.current
    ) return;

    if (acilDurum) {
      const yeniMesaj: Mesaj = {
        yerel: true,
        id: `${++mesajIdRef.current}-k`,
        rol: "kullanici",
        metin,
        saat: saatAl(),
      };
      const acilYanit: Mesaj = {
        yerel: true,
        id: `${++mesajIdRef.current}-a`,
        rol: "asistan",
        metin: "Hemen 112'yi arayın.",
        saat: saatAl(),
      };
      setMesajlar((onceki) => [...onceki, yeniMesaj, acilYanit]);
      setGirdi("");
      return;
    }

    onayIste(
      "Sorunuz ve sohbet geçmişiniz yanıt oluşturulması için OpenAI API'ye gönderilecek. Devam edilsin mi?",
      () => {
        void onaylanmisMesajGonder(metin);
      }
    );
  }

  async function onaylanmisMesajGonder(metin: string) {
    if (sendingRef.current) return;
    sendingRef.current = true;
    requestEpoch.current += 1;
    setSonHata("");
    const yeniMesaj: Mesaj = {
      id: `${++mesajIdRef.current}-k`,
      rol: "kullanici",
      metin,
      saat: saatAl(),
    };

    // Ilk karsilama mesajini gecmise dahil etmiyoruz.
    const gecmis = mesajlar
      .filter((mesaj) => mesaj.id !== "hosgeldin" && !mesaj.hata && !mesaj.yerel)
      .filter((mesaj) => mesaj.metin.length <= 2000)
      .slice(-10)
      .map((mesaj) => ({
        rol: mesaj.rol,
        metin: mesaj.metin,
      }));

    setMesajlar((onceki) => [...onceki, yeniMesaj]);
    setGirdi("");
    setYukleniyor(true);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 40000);
    try {
      const yanit = await fetch(apiAdresiniAl(), {
        signal: controller.signal,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mesaj: metin,
          soru: metin,
          gecmis,
        }),
      });

      const veri = await yanit.json().catch(() => null);

      if (!yanit.ok || veri?.basarili === false) {
        if ([401, 403, 503].includes(yanit.status)) {
          setApiDurumu("kapali");
        }
        throw new Error(
          typeof veri?.hata === "string"
            ? veri.hata
            : "API sunucusundan geçerli bir yanıt alınamadı."
        );
      }

      if (
        typeof veri?.cevap !== "string" ||
        !veri.cevap.trim()
      ) {
        throw new Error("Yapay zeka bos cevap verdi.");
      }

      const cevap: Mesaj = {
        id: `${++mesajIdRef.current}-a`,
        rol: "asistan",
        metin: [
          typeof veri.uyari === "string" ? veri.uyari : "",
          veri.cevap.trim(),
        ]
          .filter(Boolean)
          .join("\n\n"),
        saat: saatAl(),
      };

      setApiDurumu("hazir");
      setDogrulandi(true);
      setMesajlar((onceki) => [...onceki, cevap]);
    } catch (hata) {
      setDogrulandi(false);
      setSonHata(metin);
      if (!(hata instanceof Error) || ["TypeError", "AbortError"].includes(hata.name)) {
        setApiDurumu("kapali");
      }

      const hataMetni =
        hata instanceof Error
          ? hata.name === "AbortError" ? "İstek zaman aşımına uğradı." : hata.message
          : "Bilinmeyen bir hata oluştu.";

      const hataMesaji: Mesaj = {
        id: `${++mesajIdRef.current}-h`,
        rol: "asistan",
        hata: true,
        metin: `Şu anda yanıt oluşturamadım.\n\n${hataMetni}\n\nSorunu yeniden deneyebilir veya eğitim kartlarını açabilirsin.`,
        saat: saatAl(),
      };

      setMesajlar((onceki) => [...onceki.filter(m => m.id !== yeniMesaj.id), hataMesaji]);
      setGirdi(metin);
    } finally {
      clearTimeout(timeout);
      sendingRef.current = false;
      setYukleniyor(false);
    }
  }

  const sohbetBasladi = mesajlar.length > 1;
  const apiDurumMetni =
    apiDurumu === "kontrol"
      ? "Bağlantı kontrol ediliyor"
      : apiDurumu === "hazir"
        ? dogrulandi ? "Yanıt alındı" : "API hazır · soru ile doğrulanır"
        : "Bağlantı doğrulanamadı";
  // The status request is advisory. A temporary status error must not lock out a real question.
  const gonderilebilir = !yukleniyor;

  return (
    <SafeAreaView style={styles.safe}><AppBackdrop/>
      <KeyboardAvoidingView
        style={[styles.ana, wide && styles.anaWide]}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.canGoBack() ? router.back() : router.replace("/")}
            accessibilityRole="button" accessibilityLabel="Ana sayfaya dön"
            style={styles.geriButon}
          >
            <Text style={styles.geriYazi}>‹</Text>
          </Pressable>

          <View style={styles.avatar}>
            <Text style={styles.avatarYazi}>✦</Text>
          </View>

          <View style={styles.headerBilgi}>
            <Text style={styles.headerBaslik}>
              Sağlık Asistanı
            </Text>

            <View style={styles.durumSatiri}>
              <View
                style={[
                  styles.durumNokta,
                  apiDurumu !== "hazir" && styles.durumNoktaKapali,
                  apiDurumu === "kontrol" && styles.durumNoktaKontrol,
                ]}
              />
              <Text style={styles.durumYazi}>
                {apiDurumMetni}
              </Text>
            </View>
          </View>

          <View style={styles.aiEtiket}>
            <Pressable accessibilityRole="button" accessibilityLabel="Yeni sohbet" disabled={yukleniyor} onPress={() => {setMesajlar([ilkMesaj]);setGirdi("");setSonHata("");}}><Text style={styles.aiEtiketYazi}>Yeni sohbet +</Text></Pressable>
          </View>
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.sohbet}
          contentContainerStyle={styles.sohbetIcerik}
          keyboardShouldPersistTaps="handled"
        >
          {apiDurumu === "kapali" && (
            <View style={styles.baglantiUyarisi}>
              <Text style={styles.baglantiUyarisiBaslik}>
                Şu an bağlanılamıyor
              </Text>
              <Text style={styles.baglantiUyarisiMetni}>
                Durum kontrolü başarısız oldu. Sorunu göndererek bağlantıyı tekrar deneyebilir veya eğitim kartlarını açabilirsin. Acil belirtilerde 112&apos;yi arayın.
              </Text>
              <View style={styles.retryActions}>
                <Pressable accessibilityRole="button" onPress={() => {setApiDurumu("kontrol");setApiKontrolDenemesi(v=>v+1);}} style={styles.retryButton}><Text style={styles.retryText}>Bağlantıyı tekrar kontrol et ↻</Text></Pressable>
                <Pressable accessibilityRole="button" onPress={() => router.push("/egitim")} style={styles.retrySecondary}><Text style={styles.retrySecondaryText}>Eğitimleri aç →</Text></Pressable>
              </View>
            </View>
          )}

          {!sohbetBasladi && (
            <View style={styles.karsilama}>
              <View style={styles.buyukAvatar}>
                <Text style={styles.buyukAvatarYazi}>
                  ✨
                </Text>
              </View>

              <Text style={styles.karsilamaBaslik}>
                Bugün ne öğrenmek istersin?
              </Text>

              <Text style={styles.karsilamaAciklama}>
                Eğitim kartlarına dayanan Türkçe sağlık bilgileri. Kullanıcı kayıtlarına erişim ve kişisel tanı yoktur.
              </Text>
            </View>
          )}

          {mesajlar.filter(m => m.id !== "hosgeldin").map((mesaj) => {
            const kullanici = mesaj.rol === "kullanici";

            return (
              <View
                key={mesaj.id}
                style={[
                  styles.mesajSatiri,
                  kullanici && styles.kullaniciSatiri,
                ]}
              >
                {!kullanici && (
                  <View style={styles.kucukAvatar}>
                    <Text style={styles.kucukAvatarYazi}>
                      ✦
                    </Text>
                  </View>
                )}

                <View
                  style={[
                    styles.mesajKutusu,
                    kullanici
                      ? styles.kullaniciMesaji
                      : styles.asistanMesaji,
                    mesaj.hata && styles.errorMessage,
                  ]}
                >
                  <Text
                    style={[
                      styles.mesajMetni,
                      kullanici && styles.kullaniciMetni,
                    ]}
                  >
                    {mesaj.metin}
                  </Text>

                  {!!mesaj.saat && <Text
                    style={[
                      styles.saat,
                      kullanici && styles.kullaniciSaat,
                    ]}
                  >
                    {mesaj.saat}
                  </Text>}
                </View>
              </View>
            );
          })}

          {!sohbetBasladi && (
            <View style={styles.oneriAlani}>
              <Text style={styles.oneriBaslik}>
                ✨ Ne hakkında konuşalım?
              </Text>

              <View style={styles.oneriGrid}>
                {ONERILER.map((oneri) => (
                  <Pressable
                    key={oneri.baslik}
                    style={styles.oneriKart}
                    disabled={!gonderilebilir}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !gonderilebilir }}
                    onPress={() =>
                      mesajGonder(oneri.soru)
                    }
                  >
                    <Text style={styles.oneriEmoji}>
                      {oneri.emoji}
                    </Text>

                    <Text style={styles.oneriKartBaslik}>
                      {oneri.baslik}
                    </Text>

                    <Text style={styles.oneriSoru}>
                      {oneri.soru}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {!!sonHata && !yukleniyor && <Pressable accessibilityRole="button" onPress={() => mesajGonder(sonHata)} style={styles.retryButton}><Text style={styles.retryText}>Soruyu yeniden dene ↻</Text></Pressable>}
          {yukleniyor && (
            <View style={styles.yukleniyor}>
              <ActivityIndicator color="#0F766E" />
              <Text style={styles.yukleniyorYazi}>
                Yapay zekâ yanıt hazırlıyor...
              </Text>
            </View>
          )}
        </ScrollView>

        <View style={styles.altAlan}>
          <Text style={styles.uyari}>
            Bu uygulama tanı veya tedavi önermez.
            {" "}Sorunuz ve sohbet geçmişiniz OpenAI API&apos;ye gönderilir; kişisel veya gerçek sağlık
            bilgisi paylaşmayın.
            {" "}Acil durumlarda 112&apos;yi arayın.
          </Text>

          <View style={styles.girdiSatiri}>
            <TextInput
              style={styles.input}
              placeholder="Sağlık hakkında bir şey sor..."
              placeholderTextColor="#94A3B8"
              value={girdi}
              onChangeText={setGirdi}
              onSubmitEditing={() => mesajGonder()}
              returnKeyType="send"
              accessibilityLabel="Sağlık sorunuzu yazın"
              editable={!yukleniyor}
              maxLength={2000}
            />

            <Pressable
              style={[
                styles.gonderButon,
                (!girdi.trim() || !gonderilebilir) &&
                  styles.pasifButon,
              ]}
              disabled={!girdi.trim() || !gonderilebilir}
              accessibilityRole="button" accessibilityLabel="Soruyu gönder"
              onPress={() => mesajGonder()}
            >
              <Text style={styles.gonderYazi}>➤</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  anaWide: {width:"100%",maxWidth:1050,alignSelf:"center",borderLeftWidth:1,borderRightWidth:1,borderColor:"transparent"},
  errorMessage:{backgroundColor:"#FFF2EC",borderColor:"#EDD0C4"},
  retryActions:{flexDirection:"row",flexWrap:"wrap",gap:9,marginTop:12},
  retryButton:{backgroundColor:"#12383D",borderRadius:10,padding:12},
  retryText:{color:"#FFFFFF",fontSize:12,fontWeight:"800"},
  retrySecondary:{backgroundColor:"#E1F2EB",borderRadius:10,padding:12},
  retrySecondaryText:{color:"#1F5C4D",fontSize:12,fontWeight:"800"},
  safe: {
    flex: 1,
    backgroundColor:"#12383D",
  },
  ana: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor:"rgba(12,37,42,0.82)",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor:"#517573",
  },
  geriButon: {
    width: 36,
    alignItems: "center",
  },
  geriYazi: {
    fontSize: 34,
    color:"#F5FFFC",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: "#24665E",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  avatarYazi: {
    color: "#FFFFFF",
    fontSize: 25,
  },
  headerBilgi: {
    flex: 1,
    marginLeft: 12,
  },
  headerBaslik: {
    color:"#F5FFFC",
    fontSize: 17,
    fontWeight: "900",
  },
  durumSatiri: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  durumNokta: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#10B981",
    marginRight: 6,
  },
  durumNoktaKapali: {
    backgroundColor: "#DC2626",
  },
  durumNoktaKontrol: {
    backgroundColor: "#D59B48",
  },
  durumYazi: {
    color:"#D2E9E1",
    fontSize: 12,
  },
  aiEtiket: {
    backgroundColor: "#E6F5F3",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  aiEtiketYazi: {
    color: "#24665E",
    fontWeight: "900",
  },
  sohbet: {
    flex: 1,
  },
  sohbetIcerik: {
    padding: 16,
    paddingBottom: 30,
    width:"100%", maxWidth:850, alignSelf:"center",
  },
  karsilama: {
    alignItems: "center",
    backgroundColor:"#12383D", borderRadius:24, padding:24,
    marginTop: 8,
    marginBottom: 22,
  },
  buyukAvatar: {
    width: 76,
    height: 76,
    borderRadius: 26,
    backgroundColor: "#E0F3F1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  buyukAvatarYazi: {
    fontSize: 34,
  },
  karsilamaBaslik: {
    fontSize: 27,
    fontWeight: "900",
    color: "#FFFFFF", textAlign:"center",
  },
  karsilamaAciklama: {
    textAlign: "center",
    color: "#D8EDE4",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
    paddingHorizontal: 15,
  },
  baglantiUyarisi: {
    backgroundColor: "#FDECEC",
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
  },
  baglantiUyarisiBaslik: {
    color: "#9B1C1C",
    fontSize: 14,
    fontWeight: "900",
    marginBottom: 5,
  },
  baglantiUyarisiMetni: {
    color: "#7D3F3F",
    fontSize: 12,
    lineHeight: 19,
  },
  mesajSatiri: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 16,
  },
  kullaniciSatiri: {
    justifyContent: "flex-end",
  },
  kucukAvatar: {
    width: 30,
    height: 30,
    borderRadius: 12,
    backgroundColor: "#24665E",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  kucukAvatarYazi: {
    color: "#FFFFFF",
    fontSize: 18,
  },
  mesajKutusu: {
    maxWidth: "82%",
    padding: 15,
    borderRadius: 18,
  },
  asistanMesaji: {
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 5,
    borderWidth: 1,
    borderColor: "#EDF1F4",
  },
  kullaniciMesaji: {
    backgroundColor: "#24665E",
    borderBottomRightRadius: 5,
  },
  mesajMetni: {
    color: "#334155",
    fontSize: 14,
    lineHeight: 22,
  },
  kullaniciMetni: {
    color: "#FFFFFF",
  },
  saat: {
    fontSize: 10,
    color: "#607D76",
    textAlign: "right",
    marginTop: 8,
  },
  kullaniciSaat: {
    color: "#D3F0ED",
  },
  oneriAlani: {
    marginTop: 10,
  },
  oneriBaslik: {
    fontSize: 16,
    fontWeight: "900",
    color:"#F5FFFC",
    marginBottom: 14,
  },
  oneriGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  oneriKart: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#C6DAD0",
    minHeight: 132,
  },
  oneriEmoji: {
    fontSize: 26,
    marginBottom: 10,
  },
  oneriKartBaslik: {
    fontSize: 14,
    fontWeight: "900",
    color: "#12383D",
    marginBottom: 6,
  },
  oneriSoru: {
    color: "#526E66",
    fontSize: 11,
    lineHeight: 17,
  },
  yukleniyor: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
  },
  yukleniyorYazi: {
    color:"#D2E9E1",
    marginLeft: 10,
  },
  altAlan: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#C6DAD0",
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 12,
  },
  uyari: {
    fontSize: 10,
    color: "#607D76",
    textAlign: "center",
    marginBottom: 10,
    lineHeight: 15,
  },
  girdiSatiri: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#F5F8FA",
    borderWidth: 1,
    borderColor: "#CBDDD3",
    borderRadius: 20,
    padding: 6,
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#12383D",
  },
  gonderButon: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: "#24665E",
    alignItems: "center",
    justifyContent: "center",
  },
  pasifButon: {
    opacity: 0.45,
  },
  gonderYazi: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "900",
  },
});

