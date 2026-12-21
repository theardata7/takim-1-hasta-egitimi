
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
import { isEmergency } from "../ai/emergency.cjs";
import { onayIste } from "../lib/onay";

type Mesaj = {
  id: string;
  rol: "kullanici" | "asistan";
  metin: string;
  saat: string;
};

type ApiDurumu = "kontrol" | "hazir" | "kapali";

function apiAdresiniAl() {
  if (Platform.OS === "web") {
    const webUrl = process.env.EXPO_PUBLIC_WEB_API_URL?.trim().replace(/\/+$/, "");
    return webUrl ? `${webUrl}/api/sor` : "/api/sor";
  }

  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (envUrl) return `${envUrl}/api/sor`;

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(":")[0];
    return `http://${host}:3002/api/sor`;
  }

  throw new Error(
    "API adresi bulunamadı. uygulama/.env dosyasına EXPO_PUBLIC_API_URL ekle."
  );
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
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([
    ilkMesaj,
  ]);
  const [girdi, setGirdi] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [apiDurumu, setApiDurumu] = useState<ApiDurumu>("kontrol");
  const [apiKontrolDenemesi, setApiKontrolDenemesi] = useState(0);

  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const mesajIdRef = useRef(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    async function apiDurumunuKontrolEt() {
      try {
        const response = await fetch(durumAdresiniAl(), {
          signal: controller.signal,
        });
        const data = await response.json();
        if (active) setApiDurumu(response.ok && data?.basarili ? "hazir" : "kapali");
      } catch {
        if (active) setApiDurumu("kapali");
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
      yukleniyor ||
      (apiDurumu !== "hazir" && !acilDurum)
    ) return;

    if (acilDurum) {
      const yeniMesaj: Mesaj = {
        id: `${++mesajIdRef.current}-k`,
        rol: "kullanici",
        metin,
        saat: saatAl(),
      };
      const acilYanit: Mesaj = {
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
    const yeniMesaj: Mesaj = {
      id: `${++mesajIdRef.current}-k`,
      rol: "kullanici",
      metin,
      saat: saatAl(),
    };

    // Ilk karsilama mesajini gecmise dahil etmiyoruz.
    const gecmis = mesajlar
      .filter((mesaj) => mesaj.id !== "hosgeldin")
      .slice(-10)
      .map((mesaj) => ({
        rol: mesaj.rol,
        metin: mesaj.metin,
      }));

    setMesajlar((onceki) => [...onceki, yeniMesaj]);
    setGirdi("");
    setYukleniyor(true);

    try {
      const yanit = await fetch(apiAdresiniAl(), {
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
        if ([401, 403, 429, 500, 502, 503, 504].includes(yanit.status)) {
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

      setMesajlar((onceki) => [...onceki, cevap]);
    } catch (hata) {
      if (!(hata instanceof Error) || hata.name === "TypeError") {
        setApiDurumu("kapali");
      }

      const hataMetni =
        hata instanceof Error
          ? hata.message
          : "Bilinmeyen bir hata oluştu.";

      const hataMesaji: Mesaj = {
        id: `${++mesajIdRef.current}-h`,
        rol: "asistan",
        metin:
          `Şu anda yanıt oluşturamadım. 💙\n\n${hataMetni}\n\n${
            apiDurumu === "hazir"
              ? "Biraz sonra tekrar deneyebilirsin."
              : "API bağlantısı kullanılamıyor. Sunucu ve OpenAI API anahtarını kontrol et."
          }`,
        saat: saatAl(),
      };

      setMesajlar((onceki) => [...onceki, hataMesaji]);
    } finally {
      setYukleniyor(false);
    }
  }

  const sohbetBasladi = mesajlar.length > 1;
  const apiDurumMetni =
    apiDurumu === "kontrol"
      ? "Bağlantı kontrol ediliyor"
      : apiDurumu === "hazir"
        ? "API yapılandırıldı"
        : "Yapay zekâ bağlantısı yok";
  const gonderilebilir =
    (apiDurumu === "hazir" || isEmergency(girdi.trim())) && !yukleniyor;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.ana}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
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
            <Text style={styles.aiEtiketYazi}>AI</Text>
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
                Genel sağlık soruları için API sunucusuna erişilemiyor veya
                sunucuda anahtar yapılandırılmamış. Acil belirtilerde 112&apos;yi
                arayın.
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
                Merhaba! 👋
              </Text>

              <Text style={styles.karsilamaAciklama}>
                Sağlık hakkında merak ettiklerini sor.
                Genel sağlık bilgilerini keşfetmene
                yardımcı olalım.
              </Text>
            </View>
          )}

          {mesajlar.map((mesaj) => {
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
              maxLength={2000}
            />

            <Pressable
              style={[
                styles.gonderButon,
                (!girdi.trim() || !gonderilebilir) &&
                  styles.pasifButon,
              ]}
              disabled={!girdi.trim() || !gonderilebilir}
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
  retryActions:{flexDirection:"row",flexWrap:"wrap",gap:9,marginTop:12},
  retryButton:{backgroundColor:"#174940",borderRadius:10,padding:12},
  retryText:{color:"#FFFFFF",fontSize:12,fontWeight:"800"},
  retrySecondary:{backgroundColor:"#E1F2EB",borderRadius:10,padding:12},
  retrySecondaryText:{color:"#1F5C4D",fontSize:12,fontWeight:"800"},
  safe: {
    flex: 1,
    backgroundColor: "#F5F8FA",
  },
  ana: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E8EEF2",
  },
  geriButon: {
    width: 36,
    alignItems: "center",
  },
  geriYazi: {
    fontSize: 34,
    color: "#123047",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: "#0F766E",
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
    color: "#123047",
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
    color: "#64748B",
    fontSize: 12,
  },
  aiEtiket: {
    backgroundColor: "#E6F5F3",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  aiEtiketYazi: {
    color: "#0F766E",
    fontWeight: "900",
  },
  sohbet: {
    flex: 1,
  },
  sohbetIcerik: {
    padding: 16,
    paddingBottom: 30,
  },
  karsilama: {
    alignItems: "center",
    marginTop: 20,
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
    color: "#123047",
  },
  karsilamaAciklama: {
    textAlign: "center",
    color: "#64748B",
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
    backgroundColor: "#0F766E",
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
    backgroundColor: "#0F766E",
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
    color: "#94A3B8",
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
    color: "#123047",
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
    borderColor: "#E8EEF2",
    minHeight: 145,
  },
  oneriEmoji: {
    fontSize: 26,
    marginBottom: 10,
  },
  oneriKartBaslik: {
    fontSize: 14,
    fontWeight: "900",
    color: "#123047",
    marginBottom: 6,
  },
  oneriSoru: {
    color: "#64748B",
    fontSize: 11,
    lineHeight: 17,
  },
  yukleniyor: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
  },
  yukleniyorYazi: {
    color: "#64748B",
    marginLeft: 10,
  },
  altAlan: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E8EEF2",
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 12,
  },
  uyari: {
    fontSize: 10,
    color: "#94A3B8",
    textAlign: "center",
    marginBottom: 10,
    lineHeight: 15,
  },
  girdiSatiri: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#F5F8FA",
    borderWidth: 1,
    borderColor: "#E2E8F0",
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
    color: "#123047",
  },
  gonderButon: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: "#0F766E",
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
