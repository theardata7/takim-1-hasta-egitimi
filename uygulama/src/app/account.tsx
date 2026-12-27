import { AppBackdrop } from "../components/app-ui";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  AuthApiError,
  AuthUser,
  deleteAccount,
  getCurrentUser,
  logout,
  updateProfile,
} from "../services/auth-client";
import {
  cancelAccountMedicineReminders,
  clearAccountLocalData,
} from "../services/account-storage";

export default function AccountScreen() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        if (!currentUser) {
          router.replace("/auth");
          return;
        }
        setUser(currentUser);
        setFullName(currentUser.fullName);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Hesap bilgileri alınamadı."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveProfile() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const updated = await updateProfile(fullName.trim());
      setUser(updated);
      setMessage("Profilin güncellendi.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Profil güncellenemedi."
      );
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      if (user) await cancelAccountMedicineReminders(user.id);
      await logout();
      router.replace("/");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Çıkış işlemi tamamlanamadı."
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeAccount() {
    if (!user || !password) {
      setError("Hesabını silmek için mevcut şifreni gir.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await cancelAccountMedicineReminders(user.id);
      await deleteAccount(password);
      await clearAccountLocalData(user.id);
      router.replace("/");
    } catch (requestError) {
      setError(
        requestError instanceof AuthApiError
          ? requestError.message
          : requestError instanceof Error
            ? requestError.message
            : "Hesap silinemedi."
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}><AppBackdrop/>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#1D765F" />
          <Text style={[styles.muted,{color:"#D2E9E1"}]}>Hesap bilgilerin yükleniyor...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}><AppBackdrop/>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable onPress={() => router.back()} style={styles.back}>
            <Text style={styles.backText}>← Geri</Text>
          </Pressable>
          <Text style={styles.eyebrow}>HESAP AYARLARI</Text>
          <Text style={styles.title}>Kişisel hesabın</Text>
          <Text style={styles.subtitle}>
            Sağlık kayıtların bu cihazda hesap kimliğine göre ayrılır.
          </Text>

          <View style={styles.card}>
            <Text style={styles.label}>E-posta</Text>
            <Text style={styles.email}>{user?.email}</Text>
            <Text style={[styles.label, styles.nameLabel]}>Ad ve soyad</Text>
            <TextInput
              autoCapitalize="words"
              maxLength={120}
              value={fullName}
              onChangeText={setFullName}
              style={styles.input}
            />
            {!!error && <Text style={styles.error}>{error}</Text>}
            {!!message && <Text style={styles.success}>{message}</Text>}
            <Button label="Profili kaydet" onPress={saveProfile} disabled={busy} />
          </View>

          {user?.role === "admin" && (
            <Button
              label="Yönetim panelini aç"
              onPress={() => router.push("/admin")}
              secondary
            />
          )}
          <Button
            label="Güvenli çıkış yap"
            onPress={signOut}
            secondary
            disabled={busy}
          />

          <View style={styles.dangerCard}>
            <Text style={styles.dangerTitle}>Hesabı sil</Text>
            <Text style={styles.dangerText}>
              Hesabın ve sunucuda saklanan kayıtların kalıcı olarak silinir.
              Devam etmeden önce bunu dikkatle değerlendir.
            </Text>
            {!confirmDelete ? (
              <Pressable
                onPress={() => {
                  setConfirmDelete(true);
                  setError("");
                }}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteButtonText}>Hesabı silme işlemini başlat</Text>
              </Pressable>
            ) : (
              <View>
                <TextInput
                  secureTextEntry
                  autoComplete="current-password"
                  placeholder="Mevcut şifren"
                  placeholderTextColor="#A47777"
                  value={password}
                  onChangeText={setPassword}
                  style={styles.passwordInput}
                />
                <View style={styles.actions}>
                  <Pressable
                    onPress={() => {
                      setConfirmDelete(false);
                      setPassword("");
                      setError("");
                    }}
                    style={styles.cancelButton}
                  >
                    <Text style={styles.cancelText}>Vazgeç</Text>
                  </Pressable>
                  <Pressable
                    disabled={busy}
                    onPress={removeAccount}
                    style={styles.deleteButton}
                  >
                    <Text style={styles.deleteButtonText}>Kalıcı olarak sil</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Button({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        secondary && styles.secondaryButton,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor:"#12383D" },
  flex: { flex: 1 },
  content: {
    width: "100%",
    maxWidth: 620,
    alignSelf: "center",
    padding: 22,
    paddingBottom: 48,
  },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  muted: { color: "#70817C", fontSize: 14 },
  back: { paddingVertical: 12, marginBottom: 24, alignSelf: "flex-start" },
  backText: { color:"#DDF4E8", fontWeight: "700" },
  eyebrow: { color:"#BAE4CC", letterSpacing: 1.4, fontSize: 11, fontWeight: "900" },
  title: { color:"#F5FFFC", fontSize: 26, fontWeight: "900", marginTop: 10 },
  subtitle: { color:"#D2E9E1", fontSize: 14, lineHeight: 21, marginTop: 8, marginBottom: 24 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 22, padding: 20, borderColor: "#CADDD3", borderWidth: 1, marginBottom: 12 },
  label: { color: "#45655D", fontWeight: "800", fontSize: 13 },
  email: { color: "#203D35", fontSize: 16, marginTop: 8 },
  nameLabel: { marginTop: 22, marginBottom: 8 },
  input: { minHeight: 50, borderRadius: 13, borderColor: "#DFE9E5", borderWidth: 1, paddingHorizontal: 14, color: "#203D35", fontSize: 15 },
  error: { color: "#9E3535", marginTop: 12, fontSize: 13 },
  success: { color: "#24665E", marginTop: 12, fontSize: 13 },
  button: { minHeight: 50, borderRadius: 14, backgroundColor: "#24665E", alignItems: "center", justifyContent: "center", marginTop: 10, paddingHorizontal: 16 },
  buttonText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  secondaryButton: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#DDE8E4" },
  secondaryText: { color: "#36534B" },
  disabled: { opacity: 0.6 },
  dangerCard: { backgroundColor: "#FFF7F7", borderColor: "#F1D9D9", borderWidth: 1, borderRadius: 18, padding: 18, marginTop: 22 },
  dangerTitle: { color: "#8C3434", fontSize: 17, fontWeight: "900" },
  dangerText: { color: "#855F5F", fontSize: 13, lineHeight: 20, marginTop: 8, marginBottom: 14 },
  deleteButton: { minHeight: 44, backgroundColor: "#A83939", borderRadius: 12, alignItems: "center", justifyContent: "center", paddingHorizontal: 14 },
  deleteButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  passwordInput: { minHeight: 48, borderRadius: 12, backgroundColor: "#FFFFFF", borderColor: "#E9CACA", borderWidth: 1, paddingHorizontal: 13, color: "#442222", marginBottom: 10 },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: 8 },
  cancelButton: { minHeight: 44, justifyContent: "center", paddingHorizontal: 14 },
  cancelText: { color: "#785B5B", fontWeight: "700" },
});

