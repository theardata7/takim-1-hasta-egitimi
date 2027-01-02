import { AppText as Text } from "../components/accessibility";
import { AppScreen } from "../components/app-ui";
import { AdminAccessGate } from "../components/admin-access-gate";
import React, { useCallback, useState } from "react";
import {ActivityIndicator, Alert, KeyboardAvoidingView, Platform, StyleSheet} from "react-native";
import {Pressable, ScrollView, TextInput, View} from "../components/indigo-primitives";
import { router, useFocusEffect } from "expo-router";
import {
  AdminAnnouncement,
  AdminArticle,
  AdminContent,
  AuthApiError,
  fetchAdminContent,
  getCurrentUser,
  removeAdminAnnouncement,
  removeAdminArticle,
  saveAdminAnnouncement,
  saveAdminArticle,
  updateAdminActivityDay,
} from "../services/auth-client";

export default function AdminContentScreen() {
  const [content, setContent] = useState<AdminContent | null>(null);
  const [section,setSection]=useState<"program"|"articles"|"announcements">("program");
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [articleId, setArticleId] = useState<string | number | undefined>();
  const [articleTitle, setArticleTitle] = useState("");
  const [articleBody, setArticleBody] = useState("");
  const [articleStatus, setArticleStatus] =
    useState<AdminArticle["status"]>("draft");

  const [announcementId, setAnnouncementId] = useState<
    string | number | undefined
  >();
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementBody, setAnnouncementBody] = useState("");
  const [announcementPublished, setAnnouncementPublished] = useState(false);

  const [dayNumber, setDayNumber] = useState(1);
  const [dayTitle, setDayTitle] = useState("");
  const [dayMotivation, setDayMotivation] = useState("");
  const [dayMinutes, setDayMinutes] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setVerified(false);
    setError("");
    try {
      const user = await getCurrentUser();
      if (!user) {
        router.replace("/auth");
        return;
      }
      if (user.role !== "admin") {
        router.replace("/");
        return;
      }
      const next = await fetchAdminContent();
      setContent(next);
      const currentDay = next.program?.days[0];
      setDayNumber(currentDay?.day ?? 1);
      setDayTitle(currentDay?.title || "");
      setDayMotivation(
        String(currentDay?.content?.motivation || "")
      );
      setDayMinutes(
        String(currentDay?.content?.durationMinutes || "")
      );
      setVerified(true);
    } catch (requestError) {
      setContent(null);
      setError(
        requestError instanceof AuthApiError
          ? requestError.message
          : requestError instanceof Error
            ? requestError.message
            : "İçerikler yüklenemedi."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  function chooseDay(number: number) {
    const day = content?.program?.days.find((item) => item.day === number);
    if (!day) return;
    setDayNumber(number);
    setDayTitle(day.title);
    setDayMotivation(String(day.content?.motivation || ""));
    setDayMinutes(String(day.content?.durationMinutes || ""));
  }

  function selectArticle(article: AdminArticle) {
    setArticleId(article.id);
    setArticleTitle(article.title);
    setArticleBody(article.body);
    setArticleStatus(article.status);
    setNotice("");
  }

  function resetArticle() {
    setArticleId(undefined);
    setArticleTitle("");
    setArticleBody("");
    setArticleStatus("draft");
  }

  async function saveArticle() {
    if (saving) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await saveAdminArticle(
        { title: articleTitle, body: articleBody, status: articleStatus },
        articleId
      );
      resetArticle();
      await load();
      setNotice("Eğitim içeriği kaydedildi.");
    } catch (requestError) {
      if (requestError instanceof AuthApiError && [401, 403].includes(requestError.status)) { setVerified(false); setContent(null); }
      setError(requestError instanceof Error ? requestError.message : "İçerik kaydedilemedi.");
    } finally {
      setSaving(false);
    }
  }

  async function saveAnnouncement() {
    if (saving) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await saveAdminAnnouncement(
        {
          title: announcementTitle,
          body: announcementBody,
          isPublished: announcementPublished,
        },
        announcementId
      );
      setAnnouncementId(undefined);
      setAnnouncementTitle("");
      setAnnouncementBody("");
      setAnnouncementPublished(false);
      await load();
      setNotice("Duyuru kaydedildi.");
    } catch (requestError) {
      if (requestError instanceof AuthApiError && [401, 403].includes(requestError.status)) { setVerified(false); setContent(null); }
      setError(requestError instanceof Error ? requestError.message : "Duyuru kaydedilemedi.");
    } finally {
      setSaving(false);
    }
  }

  async function saveDay() {
    if (saving) return;
    const durationMinutes = Number(dayMinutes);
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await updateAdminActivityDay(dayNumber, {
        title: dayTitle,
        motivation: dayMotivation,
        durationMinutes,
      });
      await load();
      setNotice(`${dayNumber}. gün güncellendi.`);
    } catch (requestError) {
      if (requestError instanceof AuthApiError && [401, 403].includes(requestError.status)) { setVerified(false); setContent(null); }
      setError(requestError instanceof Error ? requestError.message : "Program günü kaydedilemedi.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteArticle(article: AdminArticle) {
    const remove = async () => {
      setSaving(true);
      setError("");
      try {
        await removeAdminArticle(article.id);
        if (articleId === article.id) resetArticle();
        await load();
        setNotice("Eğitim içeriği silindi.");
      } catch (requestError) {
        if (requestError instanceof AuthApiError && [401, 403].includes(requestError.status)) { setVerified(false); setContent(null); }
        setError(requestError instanceof Error ? requestError.message : "İçerik silinemedi.");
      } finally {
        setSaving(false);
      }
    };
    if (Platform.OS === "web") {
      if (globalThis.confirm(`“${article.title}” içeriği silinsin mi?`)) {
        await remove();
      }
      return;
    }
    Alert.alert("İçeriği sil", `“${article.title}” kalıcı olarak silinsin mi?`, [
      { text: "Vazgeç", style: "cancel" },
      { text: "Sil", style: "destructive", onPress: () => void remove() },
    ]);
  }

  async function deleteAnnouncement(announcement: AdminAnnouncement) {
    const remove = async () => {
      setSaving(true);
      setError("");
      try {
        await removeAdminAnnouncement(announcement.id);
        if (announcementId === announcement.id) setAnnouncementId(undefined);
        await load();
        setNotice("Duyuru silindi.");
      } catch (requestError) {
        if (requestError instanceof AuthApiError && [401, 403].includes(requestError.status)) { setVerified(false); setContent(null); }
        setError(requestError instanceof Error ? requestError.message : "Duyuru silinemedi.");
      } finally {
        setSaving(false);
      }
    };
    if (Platform.OS === "web") {
      if (globalThis.confirm(`“${announcement.title}” duyurusu silinsin mi?`)) {
        await remove();
      }
      return;
    }
    Alert.alert("Duyuruyu sil", `“${announcement.title}” kalıcı olarak silinsin mi?`, [
      { text: "Vazgeç", style: "cancel" },
      { text: "Sil", style: "destructive", onPress: () => void remove() },
    ]);
  }

  function selectAnnouncement(item: AdminAnnouncement) {
    setAnnouncementId(item.id);
    setAnnouncementTitle(item.title);
    setAnnouncementBody(item.body);
    setAnnouncementPublished(item.is_published);
  }

  if (!verified || loading) return <AdminAccessGate loading={loading} error={error} retry={() => void load()} />;

  return (
    <AppScreen style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable onPress={() => router.back()} style={styles.back}>
            <Text style={styles.backText}>← Yönetim paneli</Text>
          </Pressable>
          <View style={styles.hero}><Text style={styles.eyebrow}>İÇERİK STÜDYOSU</Text>
          <Text style={styles.title}>Eğitim ve duyurular</Text>
          <Text style={styles.subtitle}>
            Yayınlanan içerikleri doğru ve güncel tut. Sağlık içerikleri uzman
            değerlendirmesi yapılmadan tıbbi öneri olarak sunulmamalıdır.
          </Text></View>
          {loading && !content ? (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color="#1D765F" />
              <Text style={[styles.muted,{color:"#D2E9E1"}]}>İçerikler yükleniyor...</Text>
            </View>
          ) : (
            <>
              {!!error && (
                <View accessibilityRole="alert" style={styles.errorBox}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}
              {!!notice && <Text style={[styles.success,{color:"#C8F1DA"}]}>{notice}</Text>}
              <View style={styles.tabs}>{([{id:"program",title:"60 gün programı"},{id:"articles",title:"Eğitimler"},{id:"announcements",title:"Duyurular"}] as const).map(tab=><Pressable accessibilityRole="button" accessibilityState={{selected:section===tab.id}} key={tab.id} onPress={()=>setSection(tab.id)} style={[styles.tab,section===tab.id&&styles.tabActive]}><Text style={[styles.tabText,section===tab.id&&styles.tabTextActive]}>{tab.title}</Text></Pressable>)}</View>

              {section==="program"&&<View style={styles.card}>
                <SectionTitle
                  eyebrow="PROGRAM EDİTÖRÜ"
                  title={content?.program?.title || "60 günlük program"}
                />
                <Text style={styles.muted}>
                  Gün başlığı, motivasyon metni ve yaklaşık süre düzenlenebilir.
                  Hareket/doz önerisi alanları bu panelden değiştirilemez.
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.dayPicker}
                >
                  {Array.from({ length: 60 }, (_, index) => index + 1).map(
                    (day) => (
                      <Pressable
                        key={day}
                        onPress={() => chooseDay(day)}
                        style={[
                          styles.dayPill,
                          day === dayNumber && styles.dayPillActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayPillText,
                            day === dayNumber && styles.dayPillTextActive,
                          ]}
                        >
                          {day}
                        </Text>
                      </Pressable>
                    )
                  )}
                </ScrollView>
                <Field label="Gün başlığı" value={dayTitle} onChangeText={setDayTitle} />
                <Field
                  label="Motivasyon metni"
                  value={dayMotivation}
                  onChangeText={setDayMotivation}
                  multiline
                />
                <Field
                  label="Yaklaşık süre (dakika)"
                  value={dayMinutes}
                  onChangeText={setDayMinutes}
                  keyboardType="number-pad"
                />
                <ActionButton
                  label={`${dayNumber}. günü kaydet`}
                  onPress={saveDay}
                  busy={saving}
                />
              </View>}

              {section==="articles"&&<View style={styles.card}>
                <SectionTitle eyebrow="HASTA EĞİTİMİ" title="Eğitim içeriği" />
                <Text style={styles.muted}>
                  Taslaklar yönetim alanında kalır; yayınlanan içerikler eğitim
                  ekranında görünür.
                </Text>
                <View style={styles.itemList}>
                  {(content?.articles || []).map((article) => (
                    <View key={String(article.id)} style={styles.itemRow}>
                      <Pressable
                        onPress={() => selectArticle(article)}
                        style={styles.itemMain}
                      >
                        <Text style={styles.itemTitle}>{article.title}</Text>
                        <Text style={styles.itemMeta}>
                          {article.status === "published" ? "Yayında" : "Taslak"}
                        </Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => void deleteArticle(article)}
                        style={styles.smallDelete}
                      >
                        <Text style={styles.smallDeleteText}>Sil</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
                <Field label="Başlık" value={articleTitle} onChangeText={setArticleTitle} />
                <Field
                  label="Eğitim metni"
                  value={articleBody}
                  onChangeText={setArticleBody}
                  multiline
                />
                <Pressable
                  onPress={() =>
                    setArticleStatus((status) =>
                      status === "draft" ? "published" : "draft"
                    )
                  }
                  style={styles.toggle}
                >
                  <Text style={styles.toggleText}>
                    {articleStatus === "published"
                      ? "● Yayında (değiştirmek için dokun)"
                      : "○ Taslak (yayınlamak için dokun)"}
                  </Text>
                </Pressable>
                <View style={styles.buttonRow}>
                  <ActionButton
                    label={articleId ? "Güncelle" : "İçerik oluştur"}
                    onPress={saveArticle}
                    busy={saving}
                  />
                  {articleId !== undefined && (
                    <Pressable onPress={resetArticle} style={styles.cancel}>
                      <Text style={styles.cancelText}>Yeni içerik</Text>
                    </Pressable>
                  )}
                </View>
              </View>}

              {section==="announcements"&&<View style={styles.card}>
                <SectionTitle eyebrow="BİLGİLENDİRME" title="Duyurular" />
                <Pressable
                  onPress={() => {
                    setAnnouncementId(undefined);
                    setAnnouncementTitle("");
                    setAnnouncementBody("");
                    setAnnouncementPublished(false);
                  }}
                  style={styles.newItem}
                >
                  <Text style={styles.newItemText}>+ Yeni duyuru</Text>
                </Pressable>
                <View style={styles.itemList}>
                  {(content?.announcements || []).map((item) => (
                    <View key={String(item.id)} style={styles.itemRow}>
                      <Pressable
                        onPress={() => selectAnnouncement(item)}
                        style={styles.itemMain}
                      >
                        <Text style={styles.itemTitle}>{item.title}</Text>
                        <Text style={styles.itemMeta}>
                          {item.is_published ? "Yayında" : "Taslak"}
                        </Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => void deleteAnnouncement(item)}
                        style={styles.smallDelete}
                      >
                        <Text style={styles.smallDeleteText}>Sil</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
                <Field
                  label="Duyuru başlığı"
                  value={announcementTitle}
                  onChangeText={setAnnouncementTitle}
                />
                <Field
                  label="Duyuru metni"
                  value={announcementBody}
                  onChangeText={setAnnouncementBody}
                  multiline
                />
                <Pressable
                  onPress={() => setAnnouncementPublished((value) => !value)}
                  style={styles.toggle}
                >
                  <Text style={styles.toggleText}>
                    {announcementPublished
                      ? "● Yayında (değiştirmek için dokun)"
                      : "○ Taslak (yayınlamak için dokun)"}
                  </Text>
                </Pressable>
                <ActionButton
                  label={announcementId ? "Duyuruyu güncelle" : "Duyuru oluştur"}
                  onPress={saveAnnouncement}
                  busy={saving}
                />
              </View>}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <View style={styles.sectionTitleWrap}>
      <Text style={styles.sectionEyebrow}>{eyebrow}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  multiline = false,
  keyboardType = "default",
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
  keyboardType?: "default" | "number-pad";
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        keyboardType={keyboardType}
        textAlignVertical={multiline ? "top" : "center"}
        style={[styles.input, multiline && styles.textArea]}
      />
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  busy,
}: {
  label: string;
  onPress: () => void;
  busy: boolean;
}) {
  return (
    <Pressable
      disabled={busy}
      onPress={onPress}
      style={[styles.actionButton, busy && styles.disabled]}
    >
      {busy ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text style={styles.actionButtonText}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero:{backgroundColor:"#174940",padding:22,borderRadius:21,marginBottom:16},
  tabs:{flexDirection:"row",flexWrap:"wrap",padding:5,gap:6,backgroundColor:"#E7F0EB",borderRadius:13,marginBottom:14},
  tab:{flexGrow:1,paddingHorizontal:12,paddingVertical:11,borderRadius:10,alignItems:"center"},tabActive:{backgroundColor:"#1B5C56"},tabText:{color:"#36534B",fontSize:12,fontWeight:"800"},tabTextActive:{color:"white"},
  safe: { flex: 1, backgroundColor:"#12383D" },
  flex: { flex: 1 },
  content: { width: "100%", maxWidth: 1120, alignSelf: "center", padding: 20, paddingBottom: 52 },
  back: { alignSelf: "flex-start", paddingVertical: 12, marginBottom: 18 },
  backText: { color:"#DDF4E8", fontWeight: "800" },
  eyebrow: { color: "#BCEBDA", letterSpacing: 1.4, fontSize: 10, fontWeight: "900" },
  title: { color: "#FFFFFF", fontSize: 30, fontWeight: "900", marginTop: 7 },
  subtitle: { color: "#C5E5D8", fontSize: 13, lineHeight: 20, marginTop: 9, marginBottom: 20 },
  loading: { paddingVertical: 70, alignItems: "center", gap: 12 },
  muted: { color: "#778781", fontSize: 12, lineHeight: 18, marginBottom: 12 },
  card: { backgroundColor: "#F6FBF7", borderColor: "#E6EEEB", borderWidth: 1, borderRadius: 19, padding: 17, marginBottom: 14 },
  sectionTitleWrap: { marginBottom: 11 },
  sectionEyebrow: { color: "#1D765F", letterSpacing: 1.1, fontSize: 9, fontWeight: "900" },
  sectionTitle: { color: "#193B33", fontSize: 18, fontWeight: "900", marginTop: 5 },
  dayPicker: { gap: 7, paddingVertical: 8, marginBottom: 10 },
  dayPill: { width: 35, height: 35, borderRadius: 12, backgroundColor: "#F2F6F4", alignItems: "center", justifyContent: "center" },
  dayPillActive: { backgroundColor: "#1B5C56" },
  dayPillText: { color: "#70817C", fontSize: 11, fontWeight: "800" },
  dayPillTextActive: { color: "#FFFFFF" },
  field: { marginBottom: 13 },
  label: { color: "#45655D", fontSize: 12, fontWeight: "800", marginBottom: 7 },
  input: { minHeight: 46, borderColor: "#DFE9E5", borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, color: "#203D35", fontSize: 14, backgroundColor: "#FBFDFC" },
  textArea: { minHeight: 105, paddingTop: 12 },
  actionButton: { minHeight: 46, borderRadius: 12, backgroundColor: "#1B5C56", alignItems: "center", justifyContent: "center", paddingHorizontal: 14, flex: 1 },
  actionButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900" },
  disabled: { opacity: 0.6 },
  itemList: { marginBottom: 12, borderTopWidth: 1, borderTopColor: "#EFF3F1" },
  newItem: { alignSelf: "flex-start", paddingVertical: 8, paddingHorizontal: 10, backgroundColor: "#E7F5EF", borderRadius: 9, marginBottom: 10 },
  newItemText: { color: "#1D765F", fontSize: 11, fontWeight: "900" },
  itemRow: { minHeight: 54, flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#EFF3F1", gap: 10 },
  itemMain: { flex: 1, paddingVertical: 9 },
  itemTitle: { color: "#2B483F", fontSize: 13, fontWeight: "800" },
  itemMeta: { color: "#88958F", fontSize: 10, marginTop: 3 },
  smallDelete: { paddingHorizontal: 11, paddingVertical: 8, backgroundColor: "#FFF0F0", borderRadius: 9 },
  smallDeleteText: { color: "#9E3535", fontSize: 10, fontWeight: "800" },
  toggle: { alignSelf: "flex-start", paddingVertical: 9, marginBottom: 5 },
  toggleText: { color: "#45655D", fontWeight: "800", fontSize: 12 },
  buttonRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  cancel: { paddingHorizontal: 12, paddingVertical: 11 },
  cancelText: { color: "#45655D", fontWeight: "800", fontSize: 11 },
  errorBox: { backgroundColor: "#FFF0F0", padding: 12, borderRadius: 12, marginBottom: 12 },
  errorText: { color: "#9E3535", fontSize: 12, lineHeight: 18 },
  success: { color: "#1D765F", fontSize: 12, fontWeight: "800", marginBottom: 12 },
});

