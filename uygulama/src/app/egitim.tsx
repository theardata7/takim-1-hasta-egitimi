
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  fetchPublishedAnnouncements,
  fetchPublishedArticles,
} from "../services/auth-client";

import veri from "../data/veri.json";

const hipertansiyon = veri.kaynakliKartlar.find((kart) => kart.id === "k01");

type PublishedArticle = {
  id: string | number;
  title: string;
  body: string;
};

type PublishedAnnouncement = {
  id: string | number;
  title: string;
  body: string;
};

const egitimler = [
  ...(hipertansiyon ? [{
    id: hipertansiyon.id,
    baslik: hipertansiyon.konu,
    aciklama: "Kartı ve bilgi kaynaklarını incele.",
    ikon: "♥",
    kategori: "TANSİYON",
    sure: "1 dk",
    renk: "#FFE9E9",
    vurgu: "#9E2045",
  }] : []),
  {
    id: "el-hijyeni",
    baslik: "El Hijyeni",
    aciklama: "Doğru el yıkama tekniklerini öğren.",
    ikon: "🧼",
    kategori: "KİŞİSEL BAKIM",
    sure: "3 dk",
    renk: "#E0F5F0",
    vurgu: "#0F766E",
  },
  {
    id: "saglikli-beslenme",
    baslik: "Sağlıklı Beslenme",
    aciklama: "Dengeli beslenmenin temel ilkelerini keşfet.",
    ikon: "🥗",
    kategori: "BESLENME",
    sure: "5 dk",
    renk: "#FFF0DB",
    vurgu: "#C77D22",
  },
  {
    id: "fiziksel-aktivite",
    baslik: "Fiziksel Aktivite",
    aciklama: "Hareketli yaşam için ilk adımı at.",
    ikon: "🏃",
    kategori: "AKTİF YAŞAM",
    sure: "4 dk",
    renk: "#E9E8FF",
    vurgu: "#6B5BD2",
  },
] as const;

export default function EgitimEkrani() {
  const [articles, setArticles] = useState<PublishedArticle[]>([]);
  const [announcements, setAnnouncements] = useState<PublishedAnnouncement[]>([]);
  const [remoteError, setRemoteError] = useState("");

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const failed = () => {
      if (active) setRemoteError("Bazı ek içerikler yüklenemedi. Kayıtlı eğitim kartlarını açabilirsin.");
    };
    fetchPublishedArticles().then((items) => {
      if (active) setArticles(items);
    }).catch(failed);
    fetchPublishedAnnouncements().then((items) => {
      if (active) setAnnouncements(items);
    }).catch(failed);
    return () => {
      active = false;
    };
  }, [attempt]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>← Geri</Text>
        </Pressable>

        <Text style={styles.eyebrow}>SAĞLIK KÜTÜPHANESİ</Text>
        <Text style={styles.title}>Öğren, keşfet,{"\n"}iyi hisset.</Text>
        <Text style={styles.subtitle}>
          Günlük yaşamında kullanabileceğin güvenilir
          ve anlaşılır sağlık eğitimleri.
        </Text>

        <View style={styles.libraryHero}>
          <View style={{flex:1}}>
            <Text style={styles.libraryEyebrow}>ÖĞRENME MERKEZİ</Text>
            <Text style={styles.libraryHeroTitle}>Sağlığın hakkında güvenilir bilgiler keşfet.</Text>
            <Text style={styles.libraryHeroBody}>Kısa eğitim kartlarıyla kendi hızında ilerle. İçerikler tıbbi değerlendirme yerine geçmez.</Text>
          </View>
          <Text style={styles.libraryHeroIcon}>✚</Text>
        </View>
        <View style={styles.banner}>
          <Text style={styles.bannerIcon}>✨</Text>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>
              Bilgi, sağlıklı yaşamın ilk adımı.
            </Text>
            <Text style={styles.bannerText}>
              Bir konu seç ve öğrenmeye başla.
            </Text>
          </View>
        </View>

        {announcements.map((announcement) => (
          <View key={String(announcement.id)} style={styles.announcement}>
            <Text style={styles.announcementLabel}>DUYURU</Text>
            <Text style={styles.announcementTitle}>{announcement.title}</Text>
            <Text style={styles.announcementBody}>{announcement.body}</Text>
          </View>
        ))}

        {!!remoteError && (
          <View>
            <Text accessibilityRole="alert" style={styles.remoteError}>{remoteError}</Text>
            <Pressable accessibilityRole="button" style={styles.backButton}
              onPress={() => { setRemoteError(""); setAttempt((n) => n + 1); }}>
              <Text style={styles.backText}>Yeniden dene</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Eğitimler</Text>
          <Text style={styles.count}>
            {egitimler.length + articles.length} içerik
          </Text>
        </View>

        {egitimler.map((egitim) => (
          <Pressable
            key={egitim.id}
            style={({ pressed }) => [
              styles.card,
              pressed && styles.pressed,
            ]}
            onPress={() =>
              router.push({
                pathname: "/egitim-detay",
                params: { id: egitim.id },
              })
            }
          >
            <View
              style={[
                styles.iconBox,
                { backgroundColor: egitim.renk },
              ]}
            >
              <Text style={styles.icon}>{egitim.ikon}</Text>
            </View>

            <View style={styles.cardContent}>
              <Text
                style={[
                  styles.category,
                  { color: egitim.vurgu },
                ]}
              >
                {egitim.kategori}
              </Text>
              <Text style={styles.cardTitle}>
                {egitim.baslik}
              </Text>
              <Text style={styles.cardDescription}>
                {egitim.aciklama}
              </Text>
              <Text style={styles.duration}>
                ◷ {egitim.sure} okuma
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </Pressable>
        ))}

        {articles.map((article) => (
          <Pressable
            key={`article-${article.id}`}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            onPress={() =>
              router.push({
                pathname: "/egitim-detay",
                params: { id: `admin-${article.id}` },
              })
            }
          >
            <View style={[styles.iconBox, { backgroundColor: "#E8F0FB" }]}>
              <Text style={styles.icon}>📘</Text>
            </View>
            <View style={styles.cardContent}>
              <Text style={[styles.category, { color: "#4966A8" }]}>
                YENİ EĞİTİM
              </Text>
              <Text style={styles.cardTitle}>{article.title}</Text>
              <Text style={styles.cardDescription} numberOfLines={2}>
                {article.body}
              </Text>
              <Text style={styles.duration}>
                ◷ {Math.max(1, Math.ceil(article.body.length / 900))} dk okuma
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        ))}

        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            Bu uygulama tanı veya tedavi önermez.
            Eğitim içerikleri genel bilgilendirme amaçlıdır.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  libraryHero:{backgroundColor:"#123F46",borderRadius:26,padding:25,flexDirection:"row",alignItems:"center",marginBottom:16},
  libraryEyebrow:{color:"#5EEAD4",fontSize:10,fontWeight:"900",letterSpacing:1.5},
  libraryHeroTitle:{color:"#FFFFFF",fontSize:23,fontWeight:"900",lineHeight:30,marginTop:9},
  libraryHeroBody:{color:"#D1ECE7",fontSize:12,lineHeight:19,marginTop:9},
  libraryHeroIcon:{color:"#5EEAD4",fontSize:48,marginLeft:12},

  container: {
    flex: 1,
    backgroundColor: "#F3F8F7",
  },
  content: {
    width:"100%",
    maxWidth:1000,
    alignSelf:"center",
    paddingHorizontal: 22,
    paddingTop: 15,
    paddingBottom: 40,
  },
  backButton: {
    alignSelf: "flex-start",
    paddingVertical: 10,
    marginBottom: 22,
  },
  backText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F766E",
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    color: "#0C938D",
    marginBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    lineHeight: 41,
    color: "#163D40",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: "#74859A",
    lineHeight: 24,
    marginBottom: 24,
  },
  banner: {
    backgroundColor: "#E5F5F1",
    borderRadius: 22,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
  },
  announcement: {
    backgroundColor: "#FFF7E8",
    borderColor: "#F1E2C4",
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  announcementLabel: {
    color: "#9B6B25",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  announcementTitle: {
    color: "#4D3D25",
    fontSize: 15,
    fontWeight: "900",
    marginTop: 6,
  },
  announcementBody: {
    color: "#796B55",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  remoteError: {
    color: "#8C3434",
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 12,
  },
  bannerIcon: {
    fontSize: 30,
    marginRight: 15,
  },
  bannerContent: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#176B70",
    marginBottom: 6,
  },
  bannerText: {
    fontSize: 13,
    color: "#538581",
    lineHeight: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#163D40",
  },
  count: {
    fontSize: 13,
    color: "#8A9AAF",
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#EAF0F5",
    shadowColor: "#16324F",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  iconBox: {
    width: 72,
    height: 90,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  icon: {
    fontSize: 35,
  },
  cardContent: {
    flex: 1,
  },
  category: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 7,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#163D40",
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 12,
    color: "#7C8CA1",
    lineHeight: 18,
    marginBottom: 9,
  },
  duration: {
    fontSize: 11,
    color: "#9AA8B8",
    fontWeight: "600",
  },
  arrow: {
    fontSize: 28,
    color: "#9FB0BF",
    marginLeft: 6,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.99 }],
  },
  notice: {
    padding: 18,
    marginTop: 15,
    borderRadius: 16,
    backgroundColor: "#EAF6F2",
  },
  noticeText: {
    fontSize: 12,
    color: "#467B7A",
    lineHeight: 20,
    textAlign: "center",
  },
});
