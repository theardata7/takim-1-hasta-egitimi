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
import { getCurrentUser, login, register } from "../services/auth-client";

type Mode = "login" | "register";

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => {
        if (active && user) router.replace("/account");
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Oturum kontrol edilemedi."
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function submit() {
    if (busy) return;
    setError("");
    if (mode === "register" && !termsAccepted) {
      setError("Devam etmek için kullanım koşulları ve gizlilik bildirimini onayla.");
      return;
    }
    setBusy(true);
    try {
      const user =
        mode === "login"
          ? await login(email.trim(), password)
          : await register(fullName.trim(), email.trim(), password);
      router.replace(user.role === "admin" ? "/admin" : "/");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "İşlem tamamlanamadı. Lütfen tekrar dene."
      );
    } finally {
      setBusy(false);
    }
  }

  const registering = mode === "register";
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
          <Pressable onPress={() => router.replace("/")} style={styles.back}>
            <Text style={styles.backText}>← Ana sayfa</Text>
          </Pressable>

          <View style={styles.brandIcon}>
            <Text style={styles.brandIconText}>✚</Text>
          </View>
          <Text style={styles.eyebrow}>İYİ YAŞAM HESABI</Text>
          <Text style={styles.title}>
            {registering ? "Sağlık yolculuğuna katıl." : "Tekrar hoş geldin."}
          </Text>
          <Text style={styles.subtitle}>
            Kişisel ilerlemeni güvenli biçimde sakla ve kaldığın yerden devam et.
          </Text>
          {!registering && (
            <Text style={styles.adminHint}>
              Yönetici hesabı da bu ekrandan giriş yapar; panel erişimi
              veritabanındaki yönetici rolüne göre açılır.
            </Text>
          )}

          <View style={styles.card}>
            <View style={styles.modeSwitch}>
              {(["login", "register"] as const).map((value) => (
                <Pressable
                  key={value}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: mode === value }}
                  onPress={() => {
                    setMode(value);
                    setError("");
                  }}
                  style={[styles.modeButton, mode === value && styles.modeActive]}
                >
                  <Text
                    style={[
                      styles.modeText,
                      mode === value && styles.modeTextActive,
                    ]}
                  >
                    {value === "login" ? "Giriş yap" : "Hesap oluştur"}
                  </Text>
                </Pressable>
              ))}
            </View>

            {registering && (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Ad ve soyad</Text>
                <TextInput
                  autoComplete="name"
                  autoCapitalize="words"
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Adın Soyadın"
                  placeholderTextColor="#94A39F"
                  style={styles.input}
                  returnKeyType="next"
                  maxLength={120}
                />
              </View>
            )}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>E-posta</Text>
              <TextInput
                autoComplete="email"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                placeholder="ornek@eposta.com"
                placeholderTextColor="#94A39F"
                style={styles.input}
                returnKeyType="next"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Şifre</Text>
              <TextInput
                autoComplete={registering ? "new-password" : "current-password"}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                placeholder="En az 12 karakter"
                placeholderTextColor="#94A39F"
                style={styles.input}
                returnKeyType="done"
                onSubmitEditing={submit}
              />
              <Text style={styles.helper}>
                En az 12, en fazla 128 karakter kullan.
              </Text>
            </View>

            {registering && (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: termsAccepted }}
                onPress={() => setTermsAccepted((accepted) => !accepted)}
                style={styles.termsRow}
              >
                <View style={[styles.checkbox, termsAccepted && styles.checked]}>
                  {termsAccepted && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.termsText}>
                  Kullanım koşullarını ve gizlilik bildirimini okudum, kabul
                  ediyorum.
                </Text>
              </Pressable>
            )}

            {!!error && (
              <View accessibilityRole="alert" style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={submit}
              style={({ pressed }) => [
                styles.submit,
                (pressed || busy) && styles.submitPressed,
              ]}
            >
              {busy ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>
                  {registering ? "Güvenli hesap oluştur" : "Giriş yap"}
                </Text>
              )}
            </Pressable>

            <Text style={styles.privacyNote}>
              Hesap verileri PostgreSQL sunucusunda saklanır. Sağlık kayıtları
              yönetici panelinde gösterilmez.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor:"#12383D" },
  flex: { flex: 1 },
  content: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 48,
  },
  back: { alignSelf: "flex-start", paddingVertical: 12, marginBottom: 28 },
  backText: { color:"#DDF4E8", fontSize: 14, fontWeight: "700" },
  brandIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: "#24665E",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  brandIconText: { color: "#FFFFFF", fontSize: 25, fontWeight: "800" },
  eyebrow: {
    color:"#BAE4CC",
    fontSize: 11,
    letterSpacing: 1.4,
    fontWeight: "900",
  },
  title: {
    color:"#F5FFFC",
    fontSize: 26,
    lineHeight: 38,
    fontWeight: "900",
    marginTop: 10,
  },
  subtitle: {
    color:"#D2E9E1",
    fontSize: 15,
    lineHeight: 23,
    marginTop: 10,
    marginBottom: 26,
  },
  adminHint: {
    color:"#D2E9E1",
    fontSize: 12,
    lineHeight: 18,
    marginTop: -14,
    marginBottom: 18,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderColor: "#CADDD3",
    borderWidth: 1,
    borderRadius: 24,
    padding: 20,
    shadowColor: "#164A3A",
    shadowOpacity: 0.06,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  modeSwitch: {
    flexDirection: "row",
    backgroundColor: "#F2F6F4",
    borderRadius: 14,
    padding: 4,
    marginBottom: 22,
  },
  modeButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  modeActive: { backgroundColor: "#FFFFFF", elevation: 1 },
  modeText: { color: "#75847F", fontWeight: "700", fontSize: 13 },
  modeTextActive: { color: "#24665E" },
  fieldGroup: { marginBottom: 18 },
  label: { color: "#36534B", fontSize: 13, fontWeight: "800", marginBottom: 8 },
  input: {
    minHeight: 52,
    borderRadius: 14,
    borderColor: "#DFE9E5",
    borderWidth: 1,
    backgroundColor: "#FBFDFC",
    paddingHorizontal: 15,
    color: "#203D35",
    fontSize: 15,
  },
  helper: { color: "#87948F", fontSize: 11, marginTop: 7 },
  termsRow: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: "#B7C8C1",
    marginRight: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  checked: { backgroundColor: "#24665E", borderColor: "#24665E" },
  checkmark: { color: "#FFFFFF", fontWeight: "900", fontSize: 14 },
  termsText: { flex: 1, color: "#64746E", fontSize: 12, lineHeight: 18 },
  errorBox: {
    borderRadius: 12,
    backgroundColor: "#FFF0F0",
    padding: 12,
    marginBottom: 14,
  },
  errorText: { color: "#9E3535", fontSize: 13, lineHeight: 19 },
  submit: {
    minHeight: 54,
    borderRadius: 15,
    backgroundColor: "#24665E",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  submitPressed: { opacity: 0.75 },
  submitText: { color: "#FFFFFF", fontWeight: "900", fontSize: 15 },
  privacyNote: {
    color: "#87948F",
    fontSize: 11,
    lineHeight: 17,
    textAlign: "center",
    marginTop: 18,
  },
});

