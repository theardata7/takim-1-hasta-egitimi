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
  ikon: string;
  tonu: string;
  etiketi: string;
  yol: Rota;
}[] = [
  {
    baslik: "60 Günde Zinde Kal",
    aciklama: "Başlangıç seviyesine uygun hareket programını keşfet.",
    ikon: "↗",
    tonu: "#E5F5EF",
    etiketi: "FİZİKSEL AKTİVİTE",
    yol: "/aktivite",
  },
  {
    baslik: "Tansiyon Günlüğü",
    aciklama: "Ölçümlerini kaydet, değişimleri takip et.",
    ikon: "♡",
    tonu: "#FFE9E9",
    etiketi: "ÖLÇÜM TAKİBİ",
    yol: "/tansiyon",
  },
  {
    baslik: "Hasta Eğitimi",
    aciklama: "Güvenilir bilgilerle sağlığını daha iyi tanı.",
    ikon: "▤",
    tonu: "#E5F5EF",
    etiketi: "ÖĞREN",
    yol: "/egitim",
  },
  {
    baslik: "İlaçlarım",
    aciklama: "İlaçlarını ve kullanım saatlerini düzenle.",
    ikon: "✳",
    tonu: "#EEEAFE",
    etiketi: "GÜNLÜK RUTİN",
    yol: "/ilaclarim",
  },
  {
    baslik: "Yapay Zekâya Sor",
    aciklama: "Genel sağlık sorularına anlaşılır yanıtlar al.",
    ikon: "✦",
    tonu: "#FFF0DD",
    etiketi: "AKILLI ASİSTAN",
    yol: "/sor",
  },
  {
    baslik: "Su Takibi",
    aciklama: "Günlük su tüketimini takip etmeyi kolaylaştır.",
    ikon: "滴",
    tonu: "#E2F2FF",
    etiketi: "İYİ YAŞAM",
    yol: "/su-takibi",
  },
  {
    baslik: "Beslenme Günlüğü",
    aciklama: "Günlük öğünlerini ve besin değerlerini kaydet.",
    ikon: "🥗",
    tonu: "#E6F3E2",
    etiketi: "BESLENME",
    yol: "/beslenme",
  },
  {
    baslik: "Kalori Hesaplayıcı",
    aciklama: "Besin miktarlarına göre yaklaşık değerleri incele.",
    ikon: "◉",
    tonu: "#FCE8D8",
    etiketi: "BİLGİLENDİRME",
    yol: "/kalori",
  },
];

const gezinme = [
  { baslik: "Genel Bakış", ikon: "⌂", yol: "/" as const },
  { baslik: "Fiziksel Aktivite", ikon: "↗", yol: "/aktivite" as const },
  { baslik: "Hasta Eğitimi", ikon: "▤", yol: "/egitim" as const },
  { baslik: "Tansiyon Günlüğü", ikon: "♡", yol: "/tansiyon" as const },
  { baslik: "İlaçlarım", ikon: "✳", yol: "/ilaclarim" as const },
  { baslik: "Su Takibi", ikon: "滴", yol: "/su-takibi" as const },
  { baslik: "Yapay Zekâya Sor", ikon: "✦", yol: "/sor" as const },
  { baslik: "Beslenme Günlüğü", ikon: "🥗", yol: "/beslenme" as const },
  { baslik: "Kalori Hesaplayıcı", ikon: "◉", yol: "/kalori" as const },
];

export default function AnaSayfa() {
  const { width } = useWindowDimensions();
  const masaustu = width >= 980;
  const heroGorseli = width >= 1200;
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
                  onPress={() => router.push(oge.yol)}
                  style={({ pressed }) => [
                    styles.navItem,
                    index === 0 && styles.navItemActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.navIcon,
                      index === 0 && styles.navIconActive,
                    ]}
                  >
                    {oge.ikon}
                  </Text>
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

          <View style={styles.intro}>
            <Text style={styles.eyebrow}>HOŞ GELDİN 👋</Text>
            <Text style={[styles.title, masaustu && styles.titleDesktop]}>
              Sağlığın için{" "}
              <Text style={styles.titleAccent}>iyi bir başlangıç.</Text>
            </Text>
            <Text style={styles.introDescription}>
              Kendini tanı, sağlıklı alışkanlıklar edin ve ihtiyaç duyduğun
              bilgilere kolayca ulaş.
            </Text>
          </View>

          <View style={[styles.hero, masaustu && styles.heroDesktop]}>
            <View style={styles.heroGlow} />
            <View style={styles.heroCopy}>
              <View style={styles.heroPill}>
                <View style={styles.heroPillDot} />
                <Text style={styles.heroPillText}>YANINDA BİR SAĞLIK ASİSTANI</Text>
              </View>
              <Text style={styles.heroTitle}>
                Bilgiyle güçlen,{"\n"}kendine iyi bak.
              </Text>
              <Text style={styles.heroDescription}>
                Eğitim içeriklerini keşfet, günlük takibini yap ve merak
                ettiklerini güvenle sor.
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
                <View style={styles.artHeart}>
                  <Text style={styles.artHeartText}>♥</Text>
                </View>
                <View style={styles.artSparkleOne}>
                  <Text style={styles.artSparkleText}>✦</Text>
                </View>
                <View style={styles.artSparkleTwo}>
                  <Text style={styles.artSparkleText}>✧</Text>
                </View>
              </View>
            )}
          </View>

          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionEyebrow}>İYİ YAŞAM ARAÇLARI</Text>
              <Text style={styles.sectionTitle}>Senin için</Text>
            </View>
            <Text style={styles.sectionHint}>İhtiyacın olan her şey bir arada</Text>
          </View>

          <View style={styles.featureGrid}>
            {ozellikler.map((ozellik) => (
              <Pressable
                key={ozellik.yol}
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
                    <Text style={styles.featureIcon}>{ozellik.ikon}</Text>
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
  safe: {
    flex: 1,
    backgroundColor: "#F5F8F7",
  },
  page: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#F5F8F7",
  },
  sidebar: {
    width: 260,
    backgroundColor: "#FFFFFF",
    borderRightWidth: 1,
    borderRightColor: "#E9EFED",
    paddingHorizontal: 24,
    paddingTop: 34,
    paddingBottom: 24,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 58,
  },
  brandIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#087E80",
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
    color: "#173B3D",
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
    color: "#A0B1AE",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 14,
    marginLeft: 10,
  },
  navList: {
    gap: 7,
  },
  navItem: {
    minHeight: 46,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  navItemActive: {
    backgroundColor: "#EAF6F2",
  },
  navIcon: {
    color: "#8CA19D",
    width: 28,
    fontSize: 20,
    textAlign: "center",
  },
  navIconActive: {
    color: "#087E80",
  },
  navLabel: {
    color: "#6F8581",
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 8,
  },
  navLabelActive: {
    color: "#087E80",
    fontWeight: "800",
  },
  sidebarNote: {
    marginTop: "auto",
    backgroundColor: "#F3F8F6",
    borderRadius: 18,
    padding: 18,
  },
  sidebarNoteIcon: {
    color: "#D59B48",
    fontSize: 20,
    marginBottom: 11,
  },
  sidebarNoteTitle: {
    color: "#234A48",
    fontSize: 14,
    fontWeight: "900",
    lineHeight: 20,
  },
  sidebarNoteBody: {
    color: "#7D928E",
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
    marginBottom: 28,
    minHeight: 46,
  },
  topbarDesktop: {
    marginBottom: 35,
  },
  mobileBrand: {
    flexDirection: "row",
    alignItems: "center",
  },
  mobileBrandName: {
    color: "#173B3D",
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
    backgroundColor: "#E7F2EE",
    marginRight: 10,
  },
  profileBadgeText: {
    color: "#087E80",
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
    marginBottom: 23,
  },
  eyebrow: {
    color: "#0D8B83",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 2,
    marginBottom: 10,
  },
  title: {
    color: "#1C3435",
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
    color: "#0D8B83",
  },
  introDescription: {
    color: "#81928F",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 8,
    maxWidth: 560,
  },
  hero: {
    minHeight: 300,
    backgroundColor: "#087E80",
    borderRadius: 27,
    paddingHorizontal: 25,
    paddingVertical: 26,
    marginBottom: 35,
    overflow: "hidden",
    position: "relative",
    justifyContent: "center",
  },
  heroDesktop: {
    minHeight: 310,
    paddingHorizontal: 38,
    paddingVertical: 34,
    marginBottom: 43,
  },
  heroGlow: {
    position: "absolute",
    width: 330,
    height: 330,
    borderRadius: 165,
    right: -85,
    top: -98,
    backgroundColor: "#149697",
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
    backgroundColor: "#BEEBDB",
    marginRight: 7,
  },
  heroPillText: {
    color: "#D5F3EC",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 29,
    lineHeight: 36,
    fontWeight: "900",
    letterSpacing: -0.6,
  },
  heroDescription: {
    color: "#D6F1EF",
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
    color: "#087E80",
    fontSize: 11,
    fontWeight: "900",
  },
  heroButtonArrow: {
    color: "#087E80",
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
  artHeart: {
    width: 115,
    height: 115,
    borderRadius: 38,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-8deg" }],
    shadowColor: "#004B4D",
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
  },
  artHeartText: {
    color: "#E97478",
    fontSize: 59,
    lineHeight: 68,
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
    color: "#0D8B83",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.5,
    marginBottom: 5,
  },
  sectionTitle: {
    color: "#1C3435",
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  sectionHint: {
    color: "#9AA9A6",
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
    minHeight: 178,
    backgroundColor: "#FFFFFF",
    borderRadius: 19,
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
  featureIcon: {
    color: "#355A57",
    fontSize: 29,
    fontWeight: "800",
  },
  featureArrow: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: "#F5F8F7",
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
    color: "#82928E",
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
    backgroundColor: "#EAF5F0",
    borderRadius: 19,
    padding: 19,
    marginBottom: 12,
  },
  tipIconWrap: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: "#D7EDE3",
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
    borderRadius: 19,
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
