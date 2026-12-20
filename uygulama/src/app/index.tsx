import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { Heart, ToolIcon } from "../components/HealthArt";

type Rota =
  | "/aktivite"
  | "/tansiyon"
  | "/egitim"
  | "/ilaclarim"
  | "/sor"
  | "/su-takibi"
  | "/beslenme"
  | "/kalori";

const ozellikler: {
  baslik: string;
  aciklama: string;
  tonu: string;
  etiketi: string;
  yol: Rota;
}[] = [
  {
    baslik: "60 Günde Zinde Kal",
    aciklama: "Başlangıç seviyesine uygun hareket programını keşfet.",
    tonu: "#EAF1FC",
    etiketi: "FİZİKSEL AKTİVİTE",
    yol: "/aktivite",
  },
  {
    baslik: "Tansiyon Günlüğü",
    aciklama: "Ölçümlerini kaydet, değişimleri takip et.",
    tonu: "#FFE9E9",
    etiketi: "ÖLÇÜM TAKİBİ",
    yol: "/tansiyon",
  },
  {
    baslik: "Hasta Eğitimi",
    aciklama: "Güvenilir bilgilerle sağlığını daha iyi tanı.",
    tonu: "#EAF1FC",
    etiketi: "ÖĞREN",
    yol: "/egitim",
  },
  {
    baslik: "İlaçlarım",
    aciklama: "İlaçlarını ve kullanım saatlerini düzenle.",
    tonu: "#EEEAFE",
    etiketi: "GÜNLÜK RUTİN",
    yol: "/ilaclarim",
  },
  {
    baslik: "Yapay Zekâya Sor",
    aciklama: "Genel sağlık sorularına anlaşılır yanıtlar al.",
    tonu: "#FFF0DD",
    etiketi: "AKILLI ASİSTAN",
    yol: "/sor",
  },
  {
    baslik: "Su Takibi",
    aciklama: "Günlük su tüketimini takip etmeyi kolaylaştır.",
    tonu: "#E2F2FF",
    etiketi: "İYİ YAŞAM",
    yol: "/su-takibi",
  },
  {
    baslik: "Beslenme Günlüğü",
    aciklama: "Günlük öğünlerini ve besin değerlerini kaydet.",
    tonu: "#E6F3E2",
    etiketi: "BESLENME",
    yol: "/beslenme",
  },
  {
    baslik: "Kalori Hesaplayıcı",
    aciklama: "Besin miktarlarına göre yaklaşık değerleri incele.",
    tonu: "#FCE8D8",
    etiketi: "BİLGİLENDİRME",
    yol: "/kalori",
  },
];

const gezinme = [
  { baslik: "Genel Bakış", yol: "/" as const },
  { baslik: "Fiziksel Aktivite", yol: "/aktivite" as const },
  { baslik: "Hasta Eğitimi", yol: "/egitim" as const },
  { baslik: "Tansiyon Günlüğü", yol: "/tansiyon" as const },
  { baslik: "İlaçlarım", yol: "/ilaclarim" as const },
  { baslik: "Su Takibi", yol: "/su-takibi" as const },
  { baslik: "Yapay Zekâya Sor", yol: "/sor" as const },
  { baslik: "Beslenme Günlüğü", yol: "/beslenme" as const },
  { baslik: "Kalori Hesaplayıcı", yol: "/kalori" as const },
];

export default function AnaSayfa() {
  const { width } = useWindowDimensions();
  const masaustu = width >= 980;
  const heroGorseli = width >= 1260 || (width >= 880 && !masaustu);
  const genisKartlar = width >= 700;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.page}>
        {masaustu && (
          <View style={styles.sidebar}>
            <View style={styles.brand}>
              <View style={styles.brandIcon}>
                <Text style={styles.brandIconText}>✚</Text>
              </View>
              <View>
                <Text style={styles.brandName}>İyi Yaşam</Text>
                <Text style={styles.brandCaption}>SAĞLIK YOLCULUĞUN</Text>
              </View>
            </View>

            <Text style={styles.navCaption}>MENÜ</Text>
            <View style={styles.navList}>
              {gezinme.map((oge, index) => (
                <Pressable
                  key={oge.baslik}
                  accessibilityRole="button"
                  accessibilityLabel={oge.baslik}
                  onPress={() => router.push(oge.yol)}
                  style={({ pressed }) => [
                    styles.navItem,
                    index === 0 && styles.navItemActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <ToolIcon route={oge.yol} active={index === 0} />
                  <Text
                    style={[
                      styles.navLabel,
                      index === 0 && styles.navLabelActive,
                    ]}
                  >
                    {oge.baslik}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.sidebarNote}>
              <Text style={styles.sidebarNoteIcon}>✦</Text>
              <Text style={styles.sidebarNoteTitle}>Küçük adımlar,</Text>
              <Text style={styles.sidebarNoteTitle}>iyi hissettirir.</Text>
              <Text style={styles.sidebarNoteBody}>
                Sağlık yolculuğunda her gün kendin için bir şey yap.
              </Text>
            </View>

            <Text style={styles.sidebarFooter}>Hasta Eğitimi Asistanı</Text>
          </View>
        )}

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.content,
            masaustu && styles.contentDesktop,
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.topbar, masaustu && styles.topbarDesktop]}>
            {!masaustu && (
              <View style={styles.mobileBrand}>
                <View style={styles.brandIcon}>
                  <Text style={styles.brandIconText}>✚</Text>
                </View>
                <Text style={styles.mobileBrandName}>İyi Yaşam</Text>
              </View>
            )}
            <View style={styles.topbarSpacer} />
            <Pressable
              onPress={() => router.push("/auth")}
              accessibilityRole="button"
              accessibilityLabel="Hesap oluştur veya giriş yap"
              style={({ pressed }) => [
                styles.accountShortcut,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.profileBadge}>
                <Text style={styles.profileBadgeText}>✦</Text>
              </View>
              <View>
                <Text style={styles.profileName}>Hesap / Giriş</Text>
                <Text style={styles.profileCaption}>Kişisel alanın</Text>
              </View>
            </Pressable>
          </View>

          {!masaustu && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickNav}>
            {[
              {title:"🏃 60 Gün",path:"/aktivite" as const},
              {title:"🥗 Beslenme",path:"/beslenme" as const},
              {title:"💧 Su takibi",path:"/su-takibi" as const},
              {title:"🩺 Tansiyon",path:"/tansiyon" as const},
              {title:"✦ Asistan",path:"/sor" as const},
            ].map(item=><Pressable key={item.path} accessibilityRole="button" onPress={()=>router.push(item.path)} style={styles.quickNavChip}><Text style={styles.quickNavText}>{item.title}</Text></Pressable>)}
          </ScrollView>}
          <View style={styles.intro}>
            <Text style={styles.eyebrow}>İYİ YAŞAM</Text>
            <Text style={[styles.title, masaustu && styles.titleDesktop]}>
              Bugün{" "}<Text style={styles.titleAccent}>nasılsın?</Text>
            </Text>
            <Text style={styles.introDescription}>
              Günlük kayıtlarını ve eğitimlerini buradan takip edebilirsin.
            </Text>
          </View>

          <View style={styles.welcomeStrip}><View><Text style={styles.welcomeEyebrow}>SAĞLIK KONTROL MERKEZİ</Text><Text style={styles.welcomeTitle}>Bugünün küçük adımı, yarının güçlü alışkanlığı.</Text></View><Text style={styles.welcomeSymbol}>✦</Text></View>
          <View style={[styles.hero, masaustu && styles.heroDesktop]}>
            <View style={styles.heroGlow} />
            {!heroGorseli && (
              <View style={{ alignSelf: "center", marginBottom: 12 }} pointerEvents="none">
                <Heart size={112} />
              </View>
            )}
            <View style={styles.heroCopy}>
              <View style={styles.heroPill}>
                <View style={styles.heroPillDot} />
                <Text style={styles.heroPillText}>HASTA EĞİTİMİ</Text>
              </View>
              <Text style={styles.heroTitle}>
                Sağlık hakkında{"\n"}ne merak ediyorsun?
              </Text>
              <Text style={styles.heroDescription}>
                Bir eğitim kartı aç veya genel bilgi almak için asistana sor.
              </Text>
              <View style={styles.heroActions}>
                <Pressable
                  onPress={() => router.push("/egitim")}
                  style={({ pressed }) => [
                    styles.heroButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.heroButtonText}>Eğitimleri keşfet</Text>
                  <Text style={styles.heroButtonArrow}>→</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push("/sor")}
                  style={({ pressed }) => [
                    styles.heroSecondaryButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.heroSecondaryText}>Asistana sor</Text>
                </Pressable>
              </View>
            </View>

            {heroGorseli && (
              <View style={styles.heroArt} pointerEvents="none">
                <View style={styles.artOrbitOuter} />
                <View style={styles.artOrbitInner} />
                <Heart size={204} />
                <View style={styles.artSparkleOne}>
                  <Text style={styles.artSparkleText}>✦</Text>
                </View>
                <View style={styles.artSparkleTwo}>
                  <Text style={styles.artSparkleText}>✧</Text>
                </View>
              </View>
            )}
          </View>

          <View style={styles.dashboardQuickGrid}>
            <Pressable accessibilityRole="button" onPress={()=>router.push("/aktivite")} style={[styles.dashboardQuickCard,{backgroundColor:"#E3F5F0"}]}>
              <Text style={styles.dashboardQuickEmoji}>🏃</Text>
              <Text style={styles.dashboardQuickTitle}>60 Günlük Program</Text>
              <Text style={styles.dashboardQuickSub}>Bugünkü hareketine geç ↗</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={()=>router.push("/beslenme")} style={[styles.dashboardQuickCard,{backgroundColor:"#FFF1E1"}]}>
              <Text style={styles.dashboardQuickEmoji}>🥗</Text>
              <Text style={styles.dashboardQuickTitle}>Beslenme Günlüğü</Text>
              <Text style={styles.dashboardQuickSub}>Öğünlerini kaydet ↗</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={()=>router.push("/su-takibi")} style={[styles.dashboardQuickCard,{backgroundColor:"#E5F1FF"}]}>
              <Text style={styles.dashboardQuickEmoji}>💧</Text>
              <Text style={styles.dashboardQuickTitle}>Su Takibi</Text>
              <Text style={styles.dashboardQuickSub}>Günlük tüketimini izle ↗</Text>
            </Pressable>
          </View>

          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionEyebrow}>İYİ YAŞAM ARAÇLARI</Text>
              <Text style={styles.sectionTitle}>Senin için</Text>
            </View>
            <Text style={styles.sectionHint}>İhtiyacın olan her şey bir arada</Text>
          </View>

          <Pressable accessibilityRole="button" accessibilityLabel="Yemek hazırlama stüdyosunu aç" onPress={() => router.push("/yemek-hazirlama")} style={{ backgroundColor: "#0F766E", borderRadius: 22, padding: 22, marginBottom: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}><View style={{ flex: 1, paddingRight: 12 }}><Text style={{ color: "#CCFBF1", fontSize: 12, fontWeight: "800", letterSpacing: 1 }}>YENİ · BESLENME</Text><Text style={{ color: "#FFFFFF", fontSize: 22, fontWeight: "900", marginTop: 6 }}>👨‍🍳 Yemek Hazırlama Stüdyosu</Text><Text style={{ color: "#CCFBF1", fontSize: 14, marginTop: 8, lineHeight: 20 }}>Tarifleri keşfet, porsiyonları ayarla ve adım adım pişir.</Text></View><Text style={{ color: "#FFFFFF", fontSize: 26 }}>→</Text></Pressable>

          <Pressable accessibilityRole="button" onPress={()=>router.push("/aktivite")} style={styles.activitySpotlight}>
            <View style={styles.activitySpotlightIcon}><Text style={{fontSize:30}}>🏃</Text></View>
            <View style={{flex:1}}><Text style={styles.activitySpotlightTag}>ÖNE ÇIKAN PROGRAM · 60 GÜN</Text><Text style={styles.activitySpotlightTitle}>Hareket yolculuğuna devam et</Text><Text style={styles.activitySpotlightBody}>Günlük egzersiz, ilerleme takvimi ve 3B kas analizi.</Text></View>
            <Text style={{fontSize:24,color:"#FFFFFF"}}>↗</Text>
          </Pressable>
          <View style={styles.featureGrid}>
            {ozellikler.map((ozellik) => (
              <Pressable
                key={ozellik.yol}
                accessibilityRole="button"
                accessibilityLabel={ozellik.baslik}
                onPress={() => router.push(ozellik.yol)}
                style={({ pressed }) => [
                  styles.featureCard,
                  genisKartlar && styles.featureCardWide,
                  pressed && styles.featureCardPressed,
                ]}
              >
                <View style={styles.featureCardTop}>
                  <View
                    style={[
                      styles.featureIconBox,
                      { backgroundColor: ozellik.tonu },
                    ]}
                  >
                    <ToolIcon route={ozellik.yol} />
                  </View>
                  <View style={styles.featureArrow}>
                    <Text style={styles.featureArrowText}>↗</Text>
                  </View>
                </View>
                <Text style={styles.featureTag}>{ozellik.etiketi}</Text>
                <Text style={styles.featureTitle}>{ozellik.baslik}</Text>
                <Text style={styles.featureDescription}>{ozellik.aciklama}</Text>
              </Pressable>
            ))}
          </View>

          <View style={[styles.bottomRow, masaustu && styles.bottomRowDesktop]}>
            <View style={styles.tipCard}>
              <View style={styles.tipIconWrap}>
                <Text style={styles.tipIcon}>☀</Text>
              </View>
              <View style={styles.tipContent}>
                <Text style={styles.tipEyebrow}>BUGÜNÜN HATIRLATMASI</Text>
                <Text style={styles.tipTitle}>Kendine küçük bir mola ver.</Text>
                <Text style={styles.tipDescription}>
                  Gün içinde kısa hareket molaları vermek, uzun süre hareketsiz
                  kalmayı azaltmaya yardımcı olur.
                </Text>
              </View>
            </View>

            <View style={styles.disclaimer}>
              <Text style={styles.disclaimerIcon}>ⓘ</Text>
              <View style={styles.disclaimerCopy}>
                <Text style={styles.disclaimerTitle}>Bilgilendirme</Text>
                <Text style={styles.disclaimerText}>
                  Uygulama tanı veya tedavi önermez. İçerikler genel
                  bilgilendirme amaçlıdır.
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.footerText}>Kendine iyi bak. Her gün. ♡</Text>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  dashboardQuickGrid:{flexDirection:"row",flexWrap:"wrap",gap:12,marginBottom:25},
  dashboardQuickCard:{flexGrow:1,flexBasis:185,borderRadius:20,padding:19,minHeight:137,justifyContent:"center"},
  dashboardQuickEmoji:{fontSize:25,marginBottom:8},
  dashboardQuickTitle:{color:"#163D40",fontSize:15,fontWeight:"900"},
  dashboardQuickSub:{color:"#526E69",fontSize:11,marginTop:6,fontWeight:"700"},

  quickNav:{gap:9,paddingVertical:12,paddingBottom:22},
  quickNavChip:{backgroundColor:"#E4F4F1",paddingVertical:11,paddingHorizontal:15,borderRadius:22,borderWidth:1,borderColor:"#C6E6E1"},
  quickNavText:{color:"#0D514B",fontWeight:"800",fontSize:12},
  welcomeStrip:{backgroundColor:"#DFF6EF",padding:14,borderRadius:18,marginBottom:12,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
  welcomeEyebrow:{color:"#087D6D",fontSize:10,fontWeight:"900",letterSpacing:1.5},
  welcomeTitle:{color:"#12473F",fontSize:14,fontWeight:"800",marginTop:5,maxWidth:450},
  welcomeSymbol:{color:"#0D9488",fontSize:28},
  activitySpotlight:{backgroundColor:"#173D42",padding:21,borderRadius:22,marginBottom:17,flexDirection:"row",alignItems:"center",gap:15},
  activitySpotlightIcon:{width:58,height:58,borderRadius:18,backgroundColor:"#2C5B60",alignItems:"center",justifyContent:"center"},
  activitySpotlightTag:{color:"#77E5D4",fontSize:10,fontWeight:"900",letterSpacing:1},
  activitySpotlightTitle:{color:"#FFFFFF",fontSize:19,fontWeight:"900",marginTop:6},
  activitySpotlightBody:{color:"#C6E7E1",fontSize:12,lineHeight:18,marginTop:6},

  safe: {
    flex: 1,
    backgroundColor: "#F3F8F7",
  },
  page: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#F3F8F7",
  },
  sidebar: {
    width: 282,
    backgroundColor: "#102D35",
    borderRightWidth: 1,
    borderRightColor: "#214650",
    paddingHorizontal: 24,
    paddingTop: 25,
    paddingBottom: 20,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 32,
  },
  brandIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#0D9488",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  brandIconText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "900",
  },
  brandName: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  brandCaption: {
    color: "#91A5A2",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginTop: 3,
  },
  navCaption: {
    color: "#91B7BA",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 14,
    marginLeft: 10,
  },
  navList: {
    gap: 3,
  },
  navItem: {
    minHeight: 43,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  navItemActive: {
    backgroundColor: "#0F766E",
  },
  navLabel: {
    color: "#C5DDDD",
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 8,
  },
  navLabelActive: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  sidebarNote: {
    marginTop: "auto",
    backgroundColor: "#214650",
    borderRadius: 18,
    padding: 18,
  },
  sidebarNoteIcon: {
    color: "#D59B48",
    fontSize: 20,
    marginBottom: 11,
  },
  sidebarNoteTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
    lineHeight: 20,
  },
  sidebarNoteBody: {
    color: "#D1E7E5",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 9,
  },
  sidebarFooter: {
    color: "#A6B4B1",
    fontSize: 10,
    marginTop: 18,
    textAlign: "center",
  },
  scroll: {
    flex: 1,
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
  },
  contentDesktop: {
    maxWidth: 1120,
    paddingHorizontal: 48,
    paddingTop: 20,
    paddingBottom: 36,
  },
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    minHeight: 46,
  },
  topbarDesktop: {
    marginBottom: 16,
  },
  mobileBrand: {
    flexDirection: "row",
    alignItems: "center",
  },
  mobileBrandName: {
    color: "#163D40",
    fontSize: 16,
    fontWeight: "900",
  },
  topbarSpacer: {
    flex: 1,
  },
  accountShortcut: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingVertical: 3,
    paddingLeft: 8,
  },
  profileBadge: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8EFFA",
    marginRight: 10,
  },
  profileBadgeText: {
    color: "#0F766E",
    fontSize: 18,
  },
  profileName: {
    color: "#314F4C",
    fontSize: 11,
    fontWeight: "800",
  },
  profileCaption: {
    color: "#97A8A4",
    fontSize: 10,
    marginTop: 3,
  },
  intro: {
    marginBottom: 12,
  },
  eyebrow: {
    color: "#0F766E",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 2,
    marginBottom: 10,
  },
  title: {
    color: "#163D40",
    fontSize: 29,
    lineHeight: 37,
    fontWeight: "900",
    letterSpacing: -1,
  },
  titleDesktop: {
    fontSize: 36,
    lineHeight: 44,
  },
  titleAccent: {
    color: "#0F766E",
  },
  introDescription: {
    color: "#81928F",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 8,
    maxWidth: 560,
  },
  hero: {
    minHeight: 285,
    backgroundColor: "#123F46",
    borderRadius: 32,
    paddingHorizontal: 25,
    paddingVertical: 26,
    marginBottom: 24,
    overflow: "hidden",
    position: "relative",
    justifyContent: "center",
  },
  heroDesktop: {
    minHeight: 320,
    paddingHorizontal: 38,
    paddingVertical: 34,
    marginBottom: 27,
  },
  heroGlow: {
    position: "absolute",
    width: 330,
    height: 330,
    borderRadius: 165,
    right: -85,
    top: -98,
    backgroundColor: "#14665F",
    opacity: 0.72,
  },
  heroCopy: {
    maxWidth: 500,
    zIndex: 1,
  },
  heroPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
    marginBottom: 17,
  },
  heroPillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#D4E4FF",
    marginRight: 7,
  },
  heroPillText: {
    color: "#E7F0FF",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 34,
    lineHeight: 41,
    fontWeight: "900",
    letterSpacing: -0.6,
  },
  heroDescription: {
    color: "#E7F0FF",
    fontSize: 12,
    lineHeight: 19,
    maxWidth: 335,
    marginTop: 9,
  },
  heroActions: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 20,
    gap: 10,
  },
  heroButton: {
    minHeight: 43,
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  heroButtonText: {
    color: "#0F766E",
    fontSize: 11,
    fontWeight: "900",
  },
  heroButtonArrow: {
    color: "#0F766E",
    fontSize: 16,
    marginLeft: 10,
  },
  heroSecondaryButton: {
    minHeight: 43,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  heroSecondaryText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  heroArt: {
    position: "absolute",
    right: 12,
    top: 0,
    bottom: 0,
    width: 300,
    alignItems: "center",
    justifyContent: "center",
  },
  artOrbitOuter: {
    position: "absolute",
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },
  artOrbitInner: {
    position: "absolute",
    width: 175,
    height: 175,
    borderRadius: 88,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },
  artSparkleOne: {
    position: "absolute",
    top: 48,
    right: 61,
  },
  artSparkleTwo: {
    position: "absolute",
    left: 34,
    bottom: 55,
  },
  artSparkleText: {
    color: "#D7F2E9",
    fontSize: 29,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  sectionEyebrow: {
    color: "#0F766E",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.5,
    marginBottom: 5,
  },
  sectionTitle: {
    color: "#163D40",
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  sectionHint: {
    color: "#58756E",
    fontSize: 10,
    marginBottom: 3,
  },
  featureGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  featureCard: {
    width: "100%",
    minHeight: 196,
    backgroundColor: "#FFFFFF",
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "#EAF0EE",
    padding: 17,
    marginBottom: 12,
    shadowColor: "#244743",
    shadowOpacity: 0.035,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 1,
  },
  featureCardWide: {
    width: "49%",
    minHeight: 190,
    padding: 20,
  },
  featureCardPressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
  featureCardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 13,
  },
  featureIconBox: {
    width: 49,
    height: 49,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  featureArrow: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: "#F3F8F7",
    alignItems: "center",
    justifyContent: "center",
  },
  featureArrowText: {
    color: "#839793",
    fontSize: 16,
  },
  featureTag: {
    color: "#91A5A0",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  featureTitle: {
    color: "#203B3A",
    fontSize: 14,
    fontWeight: "900",
    marginBottom: 5,
  },
  featureDescription: {
    color: "#526D67",
    fontSize: 10,
    lineHeight: 16,
  },
  bottomRow: {
    marginTop: 12,
  },
  bottomRowDesktop: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 14,
  },
  tipCard: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#EAF1FC",
    borderRadius: 23,
    padding: 19,
    marginBottom: 12,
  },
  tipIconWrap: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: "#DCE8FA",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },
  tipIcon: {
    color: "#BC8A3D",
    fontSize: 23,
  },
  tipContent: {
    flex: 1,
  },
  tipEyebrow: {
    color: "#549088",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  tipTitle: {
    color: "#285B55",
    fontSize: 13,
    fontWeight: "900",
    marginBottom: 5,
  },
  tipDescription: {
    color: "#62847D",
    fontSize: 10,
    lineHeight: 16,
  },
  disclaimer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "#EAF0EE",
    padding: 18,
    marginBottom: 12,
  },
  disclaimerIcon: {
    color: "#9BABA7",
    fontSize: 21,
    marginRight: 12,
  },
  disclaimerCopy: {
    flex: 1,
  },
  disclaimerTitle: {
    color: "#526B67",
    fontSize: 11,
    fontWeight: "900",
    marginBottom: 4,
  },
  disclaimerText: {
    color: "#8B9A97",
    fontSize: 9,
    lineHeight: 15,
  },
  footerText: {
    color: "#A5B2AF",
    fontSize: 10,
    textAlign: "center",
    paddingTop: 12,
  },
  pressed: {
    opacity: 0.72,
  },
});
