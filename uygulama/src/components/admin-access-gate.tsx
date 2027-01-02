import React from "react";
import { ActivityIndicator, StyleSheet } from "react-native";
import { router } from "expo-router";
import { AppText as Text } from "./accessibility";
import { AppScreen } from "./app-ui";
import { Pressable, ScrollView, View } from "./indigo-primitives";

export function AdminAccessGate({ loading, error, retry }: { loading: boolean; error: string; retry: () => void }) {
  return <AppScreen>
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.card}>
        {loading ? <ActivityIndicator color="#6558D3" size="large" /> : null}
        <Text style={styles.title}>{loading ? "Erişim doğrulanıyor" : "Yönetim ekranı kilitli"}</Text>
        <Text accessibilityRole={loading ? undefined : "alert"} style={styles.copy}>{loading ? "Oturum ve yönetim yetkileri sunucudan kontrol ediliyor." : error || "Yönetim yetkiniz doğrulanamadı. Giriş yapın veya ana sayfaya dönün."}</Text>
        {!loading && <>
          <Pressable accessibilityRole="button" onPress={retry} style={styles.primary}><Text style={styles.primaryText}>Yeniden dene</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.replace("/auth")} style={styles.secondary}><Text style={styles.secondaryText}>Giriş ekranı</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.replace("/")} style={styles.secondary}><Text style={styles.secondaryText}>Ana sayfa</Text></Pressable>
        </>}
      </View>
    </ScrollView>
  </AppScreen>;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  card: { width: "100%", maxWidth: 440, padding: 24, gap: 16, borderRadius: 24, backgroundColor: "#F3FAF6", borderWidth: 1, borderColor: "#E7F5EC" },
  title: { color: "#102E32", fontSize: 25, fontWeight: "800" },
  copy: { color: "#315B55", fontSize: 15, lineHeight: 23 },
  primary: { minHeight: 48, backgroundColor: "#6558D3", alignItems: "center", justifyContent: "center", borderRadius: 14 },
  primaryText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  secondary: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  secondaryText: { color: "#315B55", fontWeight: "700", fontSize: 15 },
});
