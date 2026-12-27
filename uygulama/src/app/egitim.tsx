
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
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

import { educationCards, matchesEducation } from "../data/education-library.cjs";
import { useResponsiveWidth } from "../hooks/use-responsive-width";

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

const egitimler = educationCards;
const categories = ["Tümü", ...new Set(egitimler.map(card=>card.kategori)), "Yeni Eğitim"];

export default function EgitimEkrani() {
  const [articles, setArticles] = useState<PublishedArticle[]>([]);
  const [announcements, setAnnouncements] = useState<PublishedAnnouncement[]>([]);
  const [remoteError, setRemoteError] = useState("");

  const [attempt, setAttempt] = useState(0);
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("Tümü");
  const {width} = useResponsiveWidth();
  const wide = width >= 800;
  const visibleCards = egitimler.filter(card=>(category==="Tümü" || card.kategori===category) && matchesEducation(query,card.baslik,card.aciklama,card.kategori));
  const visibleArticles = articles.filter(article=>(category==="Tümü" || category==="Yeni Eğitim") && matchesEducation(query,article.title,article.body));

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
          onPress={() => router.canGoBack() ? router.back() : router.replace("/")}
          accessibilityRole="button"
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
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput accessibilityLabel="Eğitimlerde ara" placeholder="Eğitimlerde ara..." placeholderTextColor="#758A87" value={query} onChangeText={setQuery} style={styles.searchInput}/>
          {!!query && <Pressable accessibilityRole="button" accessibilityLabel="Aramayı temizle" onPress={()=>setQuery("")}><Text style={styles.clear}>✕</Text></Pressable>}
        </View>
        <View style={styles.filters}>{categories.map(name=><Pressable key={name} accessibilityRole="button" accessibilityState={{selected:category===name}} onPress={()=>setCategory(name)} style={[styles.filter,category===name&&styles.filterActive]}><Text style={[styles.filterText,category===name&&styles.filterTextActive]}>{name}</Text></Pressable>)}</View>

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
            {visibleCards.length + visibleArticles.length} içerik
          </Text>
        </View>

        <View style={wide ? styles.cardsWide : undefined}>
        {visibleCards.map((egitim) => (
          <Pressable
            key={egitim.id}
            style={({ pressed }) => [
              styles.card, wide && styles.cardWide,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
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
                {egitim.kategori.toLocaleUpperCase("tr-TR")}{egitim.source?" · KAYNAKLI":""}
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

        {visibleArticles.map((article) => (
          <Pressable
            key={`article-${article.id}`}
            accessibilityRole="button"
            style={({ pressed }) => [styles.card, wide && styles.cardWide, pressed && styles.pressed]}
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

        </View>
        {visibleCards.length+visibleArticles.length===0 && <View style={styles.empty}><Text style={styles.cardTitle}>Sonuç bulunamadı.</Text><Text style={styles.cardDescription}>Başka bir kelime veya kategori deneyebilirsin.</Text><Pressable accessibilityRole="button" onPress={()=>{setCategory("Tümü");setQuery("");}}><Text style={styles.backText}>Filtreleri temizle</Text></Pressable></View>}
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
  searchBox:{backgroundColor:"white",borderRadius:15,paddingHorizontal:14,minHeight:52,flexDirection:"row",alignItems:"center",gap:10,borderWidth:1,borderColor:"#DCE8E4",marginBottom:12},
  searchIcon:{fontSize:25,color:"#347567"},searchInput:{flex:1,fontSize:15,color:"#163D40",paddingVertical:12},clear:{fontSize:17,color:"#496B63",padding:5},
  filters:{flexDirection:"row",flexWrap:"wrap",gap:8,marginBottom:24},filter:{paddingHorizontal:13,paddingVertical:9,borderRadius:18,backgroundColor:"#E5EFEC"},filterActive:{backgroundColor:"#174940"},filterText:{color:"#345D57",fontSize:12,fontWeight:"700"},filterTextActive:{color:"white"},
  cardsWide:{flexDirection:"row",flexWrap:"wrap",gap:12},cardWide:{flexBasis:"48%",flexGrow:1,marginBottom:0},empty:{padding:20,backgroundColor:"white",borderRadius:20,marginVertical:16},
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
