import { AppText as Text } from "../components/accessibility";
import { AppScreen } from "../components/app-ui";
import { AdminAccessGate } from "../components/admin-access-gate";
import React, { useCallback, useState } from "react";
import {ActivityIndicator, RefreshControl, StyleSheet} from "react-native";
import {Pressable, ScrollView, TextInput, View} from "../components/indigo-primitives";
import { router, useFocusEffect } from "expo-router";
import { useResponsiveWidth } from "../hooks/use-responsive-width";
import { onayIste } from "../lib/onay";
import {
  AdminUser,
  AuthApiError,
  fetchAdminSummary,
  fetchAdminUsers,
  getCurrentUser,
  setAdminUserActive,
} from "../services/auth-client";

type Summary = Awaited<ReturnType<typeof fetchAdminSummary>>;
const USER_PAGE_SIZE = 50;

export default function AdminScreen() {
  const { width } = useResponsiveWidth();
  const desktop = width >= 850;
  const [summary, setSummary] = useState<Summary | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [userTotal, setUserTotal] = useState(0);
  const [userOffset, setUserOffset] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setVerified(false);
    setError("");
    try {
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        router.replace("/auth");
        return;
      }
      if (currentUser.role !== "admin") {
        router.replace("/");
        return;
      }
      const [nextSummary, userPage] = await Promise.all([
        fetchAdminSummary(),
        fetchAdminUsers(USER_PAGE_SIZE, userOffset, appliedSearch),
      ]);
      setSummary(nextSummary);
      setUsers(userPage.users);
      setUserTotal(userPage.total);
      setVerified(true);
    } catch (requestError) {
      setSummary(null);
      setUsers([]);
      setUserTotal(0);
      setError(
        requestError instanceof AuthApiError
          ? requestError.message
          : requestError instanceof Error
            ? requestError.message
            : "Yönetim verileri alınamadı."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [appliedSearch, userOffset]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  async function toggleActive(target: AdminUser) {
    setUpdatingId(target.id);
    setError("");
    try {
      const updated = await setAdminUserActive(target.id, !target.isActive);
      setUsers((current) =>
        current.map((user) => (user.id === updated.id ? updated : user))
      );
      const nextSummary = await fetchAdminSummary();
      setSummary(nextSummary);
    } catch (requestError) {
      if (requestError instanceof AuthApiError && [401, 403].includes(requestError.status)) {
        setVerified(false); setSummary(null); setUsers([]);
      }
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Hesap durumu güncellenemedi."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const metrics = [
    { key: "totalPatients", label: "Toplam hasta", icon: "◎" },
    { key: "activePatients", label: "Aktif hesap", icon: "●" },
    { key: "newUsers7d", label: "Son 7 gün yeni", icon: "↑" },
    { key: "activeUsers7d", label: "7 günde aktif", icon: "◷" },
    { key: "programStarters", label: "Programa başlayan", icon: "✓" },
    { key: "completedPrograms", label: "Programı bitiren", icon: "✦" },
  ] as const;

  if (!verified || loading) return <AdminAccessGate loading={loading} error={error} retry={() => void load()} />;

  return (
    <AppScreen style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.content, desktop && styles.contentDesktop]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void load();
            }}
            tintColor="#1D765F"
          />
        }
      >
        <View style={[styles.topbar,!desktop&&styles.topbarMobile]}>
          <View>
            <Text style={styles.eyebrow}>ESENIVO • YÖNETİM</Text>
            <Text style={styles.title}>Yönetim paneli</Text>
            <Text style={styles.headerCopy}>Kullanıcılar, kullanım özetleri ve içerik yönetimi</Text>
          </View>
          <View style={styles.topbarActions}>
            <Pressable accessibilityRole="button" onPress={()=>{setRefreshing(true);void load();}} style={styles.homeButton}><Text style={styles.homeButtonText}>Yenile ↻</Text></Pressable>
            <Pressable
              onPress={() => router.push("/admin-content")}
              style={styles.homeButton}
            >
              <Text style={styles.homeButtonText}>İçerik yönetimi</Text>
            </Pressable>
            <Pressable
              onPress={() => router.replace("/")}
              style={styles.homeButton}
            >
              <Text style={styles.homeButtonText}>Ana sayfa</Text>
            </Pressable>
          </View>
        </View>

        <Text style={[styles.description,{color:"#D2E9E1"}]}>
          Kullanıcı hesaplarını ve anonim kullanım özetlerini yönet. Sağlık
          kayıtları ve kişisel takip verileri bu ekranda gösterilmez.
        </Text>

        {!!error && (
          <View accessibilityRole="alert" style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void load()} style={styles.retry}>
              <Text style={styles.retryText}>Yeniden dene</Text>
            </Pressable>
          </View>
        )}

        {loading && !summary ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#1D765F" />
            <Text style={[styles.muted,{color:"#D2E9E1"}]}>Yönetim verileri yükleniyor...</Text>
          </View>
        ) : (
          <>
            <View style={[styles.metrics, desktop && styles.metricsDesktop]}>
              {metrics.map((metric) => (
                <View
                  key={metric.key}
                  style={[styles.metricCard, desktop && styles.metricDesktop]}
                >
                  <Text style={styles.metricIcon}>{metric.icon}</Text>
                  <Text style={styles.metricValue}>
                    {summary?.[metric.key] ?? "—"}
                  </Text>
                  <Text style={styles.metricLabel}>{metric.label}</Text>
                </View>
              ))}
            </View>

            <View style={styles.completionCard}>
              <View style={styles.completionCopy}>
                <Text style={styles.completionTitle}>60 günlük program</Text>
                <Text style={styles.completionDescription}>
                  Tamamlama oranı; programa başlayan hasta hesapları temelinde
                  hesaplanır.
                </Text>
              </View>
              <View style={styles.completionVisual}><Text style={styles.completionRate}>
                {summary?.completionRate == null
                  ? "—"
                  : `${summary.completionRate}%`}
              </Text>
              {summary?.completionRate!=null&&<View style={styles.completionTrack}><View style={[styles.completionFill,{width:`${Math.max(0,Math.min(100,summary.completionRate))}%`}]}/></View>}
              </View>
            </View>

            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>HESAP YÖNETİMİ</Text>
                <Text style={styles.sectionTitle}>Kullanıcılar</Text>
              </View>
              <Text style={styles.countText}>{userTotal} kayıt</Text>
            </View>

            <View style={styles.searchRow}>
              <TextInput
                accessibilityLabel="Kullanıcı adı veya e-posta ara"
                autoCapitalize="none"
                onChangeText={setSearchText}
                onSubmitEditing={() => {
                  setUserOffset(0);
                  setAppliedSearch(searchText.trim());
                }}
                placeholder="Ad veya e-posta ile ara"
                placeholderTextColor="#87958F"
                returnKeyType="search"
                style={styles.searchInput}
                value={searchText}
              />
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setUserOffset(0);
                  setAppliedSearch(searchText.trim());
                }}
                style={styles.searchButton}
              >
                <Text style={styles.searchButtonText}>Ara</Text>
              </Pressable>
            </View>

            {users.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>
                  {appliedSearch
                    ? "Eşleşen kullanıcı bulunamadı"
                    : "Henüz kullanıcı yok"}
                </Text>
                <Text style={styles.muted}>
                  {appliedSearch
                    ? "Farklı bir ad veya e-posta deneyin."
                    : "Yeni kayıt olan kullanıcılar burada listelenir."}
                </Text>
              </View>
            ) : (
              <View style={styles.userList}>
                {users.map((user) => (
                  <View key={user.id} style={styles.userRow}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {user.fullName.trim().charAt(0).toLocaleUpperCase("tr-TR")}
                      </Text>
                    </View>
                    <View style={styles.userInfo}>
                      <Text style={styles.userName}>{user.fullName}</Text>
                      <Text style={styles.userEmail}>{user.email}</Text>
                      <Text style={styles.userMeta}>
                        {user.role === "admin" ? "Yönetici" : "Hasta hesabı"}
                        {user.createdAt
                          ? ` · ${new Date(user.createdAt).toLocaleDateString("tr-TR")}`
                          : ""}
                      </Text>
                    </View>
                    {user.role === "admin" ? (
                      <View style={styles.adminBadge}>
                        <Text style={styles.adminBadgeText}>YÖNETİCİ</Text>
                      </View>
                    ) : (
                      <Pressable
                        disabled={updatingId === user.id}
                        onPress={() => onayIste(`${user.fullName} hesabı ${user.isActive?"devre dışı bırakılsın":"etkinleştirilsin"} mı?`,()=>void toggleActive(user))}
                        style={[
                          styles.statusButton,
                          user.isActive ? styles.statusActive : styles.statusInactive,
                        ]}
                      >
                        {updatingId === user.id ? (
                          <ActivityIndicator size="small" color="#1D765F" />
                        ) : (
                          <Text
                            style={[
                              styles.statusText,
                              !user.isActive && styles.statusInactiveText,
                            ]}
                          >
                            {user.isActive ? "Aktif" : "Devre dışı"}
                          </Text>
                        )}
                      </Pressable>
                    )}
                  </View>
                ))}
              </View>
            )}
            {userTotal > USER_PAGE_SIZE && (
              <View style={styles.pagination}>
                <Pressable
                  accessibilityRole="button"
                  disabled={userOffset === 0}
                  onPress={() =>
                    setUserOffset((offset) =>
                      Math.max(0, offset - USER_PAGE_SIZE)
                    )
                  }
                  style={[
                    styles.pageButton,
                    userOffset === 0 && styles.pageButtonDisabled,
                  ]}
                >
                  <Text style={styles.pageButtonText}>Önceki</Text>
                </Pressable>
                <Text style={[styles.pageText,{color:"#D2E9E1"}]}>
                  {userOffset + 1}–{Math.min(userOffset + users.length, userTotal)} / {userTotal}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  disabled={userOffset + USER_PAGE_SIZE >= userTotal}
                  onPress={() =>
                    setUserOffset((offset) => offset + USER_PAGE_SIZE)
                  }
                  style={[
                    styles.pageButton,
                    userOffset + USER_PAGE_SIZE >= userTotal &&
                      styles.pageButtonDisabled,
                  ]}
                >
                  <Text style={styles.pageButtonText}>Sonraki</Text>
                </Pressable>
              </View>
            )}
            <Text style={styles.privacyFootnote}>
              Yönetici hesapları bu panelden kapatılamaz. Sağlık ölçümleri,
              ilaç kayıtları ve yapay zekâ sohbetleri admin API’sine dahil
              edilmez.
            </Text>
          </>
        )}
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor:"#12383D" },
  content: {
    width: "100%",
    maxWidth: 1320,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 52,
  },
  contentDesktop: { paddingHorizontal: 34, paddingTop: 30 },
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 18,backgroundColor:"#174940",borderRadius:21,padding:22 },
  topbarMobile:{flexDirection:"column",alignItems:"flex-start"},
  headerCopy:{color:"#C5E5D8",fontSize:12,lineHeight:18,marginTop:7},
  completionVisual:{minWidth:90,gap:7},completionTrack:{height:6,borderRadius:8,overflow:"hidden",backgroundColor:"#5D9E8B"},completionFill:{height:6,backgroundColor:"#CEEDD0",borderRadius:8},
  topbarActions: { flexDirection: "row", alignItems: "center", gap: 8,flexWrap:"wrap" },
  eyebrow: { color: "#BCEBDA", letterSpacing: 1.4, fontSize: 10, fontWeight: "900" },
  title: { color: "#FFFFFF", fontSize: 30, fontWeight: "900", marginTop: 7 },
  homeButton: { backgroundColor: "#D4F2CD", borderColor: "#D4F2CD", borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, borderRadius: 13 },
  homeButtonText: { color: "#36534B", fontWeight: "800", fontSize: 12 },
  description: { color: "#70817C", fontSize: 13, lineHeight: 20, marginTop: 12, marginBottom: 22, maxWidth: 700 },
  errorBox: { backgroundColor: "#FFF0F0", borderRadius: 14, padding: 14, marginBottom: 16 },
  errorText: { color: "#9E3535", fontSize: 13, lineHeight: 18 },
  retry: { alignSelf: "flex-start", marginTop: 8, paddingVertical: 4 },
  retryText: { color: "#8C3434", fontWeight: "900", fontSize: 12 },
  loading: { paddingVertical: 80, alignItems: "center", gap: 12 },
  muted: { color: "#778781", fontSize: 13, lineHeight: 19 },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metricsDesktop: { gap: 14 },
  metricCard: { flexGrow: 1, flexBasis: "30%", minWidth: 130, backgroundColor: "#F6FBF7", borderColor: "#E6EEEB", borderWidth: 1, borderRadius: 17, padding: 15 },
  metricDesktop: { flexBasis: "30%" },
  metricIcon: { color: "#1D765F", fontSize: 17, fontWeight: "900",alignSelf:"flex-start",backgroundColor:"#E5F2EB",paddingHorizontal:11,paddingVertical:7,borderRadius:10 },
  metricValue: { color: "#193B33", fontSize: 32, fontWeight: "900", marginTop: 8 },
  metricLabel: { color: "#778781", fontSize: 11, lineHeight: 16, marginTop: 4 },
  completionCard: { backgroundColor: "#1B5C56", borderRadius: 19, padding: 18, marginTop: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  completionCopy: { flex: 1 },
  completionTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "900" },
  completionDescription: { color: "#D6EEE6", fontSize: 11, lineHeight: 17, marginTop: 5, maxWidth: 440 },
  completionRate: { color: "#FFFFFF", fontSize: 27, fontWeight: "900" },
  sectionHeader: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 30, marginBottom: 12 },
  sectionEyebrow: { color:"#BAE4CC", letterSpacing: 1.2, fontSize: 9, fontWeight: "900" },
  sectionTitle: { color:"#F5FFFC", fontSize: 20, fontWeight: "900", marginTop: 5 },
  countText: { color:"#D2E9E1", fontSize: 12, paddingBottom: 3 },
  searchRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  searchInput: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DDE8E4",
    backgroundColor: "#F6FBF7",
    color: "#193B33",
    paddingHorizontal: 13,
    fontSize: 14,
  },
  searchButton: {
    minWidth: 64,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#1B5C56",
    paddingHorizontal: 16,
  },
  searchButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 12,
  },
  pageButton: {
    minHeight: 38,
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#E7F5EF",
    paddingHorizontal: 13,
  },
  pageButtonDisabled: { opacity: 0.45 },
  pageButtonText: { color: "#1D765F", fontSize: 11, fontWeight: "800" },
  pageText: { color: "#778781", fontSize: 11, fontWeight: "700" },
  userList:  { backgroundColor: "#F6FBF7", borderWidth: 1, borderColor: "#E6EEEB", borderRadius: 18, overflow: "hidden" },
  userRow: { minHeight: 82, flexDirection: "row", alignItems: "center", paddingHorizontal: 13, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#EFF3F1", gap: 11 },
  avatar: { width: 40, height: 40, borderRadius: 14, backgroundColor: "#EAF1FC", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#1D765F", fontSize: 16, fontWeight: "900" },
  userInfo: { flex: 1 },
  userName: { color: "#203D35", fontSize: 13, fontWeight: "900" },
  userEmail: { color: "#6F7F79", fontSize: 11, marginTop: 3 },
  userMeta: { color: "#9AA7A2", fontSize: 10, marginTop: 4 },
  statusButton: { minWidth: 88, minHeight: 34, borderRadius: 11, alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
  statusActive: { backgroundColor: "#E7F5EF" },
  statusInactive: { backgroundColor: "#F1F2F1" },
  statusText: { color: "#1D765F", fontSize: 10, fontWeight: "900" },
  statusInactiveText: { color: "#737E79" },
  adminBadge: { backgroundColor: "#F0EBFC", borderRadius: 9, paddingHorizontal: 9, paddingVertical: 7 },
  adminBadgeText: { color: "#665192", fontSize: 9, fontWeight: "900" },
  empty: { backgroundColor: "#F6FBF7", borderColor: "#E6EEEB", borderWidth: 1, borderRadius: 16, padding: 20 },
  emptyTitle: { color: "#36534B", fontSize: 14, fontWeight: "900", marginBottom: 6 },
  privacyFootnote: { color: "#8B9893", fontSize: 11, lineHeight: 17, marginTop: 16 },
});

