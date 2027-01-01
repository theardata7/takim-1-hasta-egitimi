import { AppText as Text } from "../components/accessibility";
import { AppScreen } from "../components/app-ui";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { getCurrentUser, login, register, requestPasswordReset, confirmPasswordReset, AuthApiError } from "../services/auth-client";

type Mode = "login" | "register" | "recover" | "confirm";

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [token,setToken]=useState("");
  const [message,setMessage]=useState("");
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
    setError("");setMessage("");
    if (mode === "register" && !termsAccepted) {
      setError("Devam etmek için kullanım koşulları ve gizlilik bildirimini onayla.");
      return;
    }
    setBusy(true);
    try {
      if(mode==="recover"){
       const result=await requestPasswordReset(email.trim());setMessage(result.mesaj||"E-postanı kontrol et.");setMode("confirm");setPassword("");return;
      }
      if(mode==="confirm"){
       await confirmPasswordReset(token,password);setToken("");setPassword("");setMode("login");setMessage("Şifren güncellendi. Yeni şifrenle giriş yap.");return;
      }
      const user =
        mode === "login"
          ? await login(email.trim(), password)
          : await register(fullName.trim(), email.trim(), password);
      router.replace(user.role === "admin" ? "/admin" : "/");
    } catch (requestError) {
      if(mode==="recover" && requestError instanceof AuthApiError && requestError.status===503){setError("Şifre kurtarma şu anda etkin değil. Hesabına erişemiyorsan ekip yöneticisiyle iletişime geç; yeni bir hesap oluşturmadan önce mevcut hesabını kurtarmayı dene.");return;}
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
  const recovering=mode==="recover",confirming=mode==="confirm";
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
          <Pressable onPress={() => router.replace("/")} style={styles.back}>
            <Text style={styles.backText}>← Ana sayfa</Text>
          </Pressable>

          <View style={styles.brandIcon}>
            <Image source={require("../../assets/images/esenivo-mark.png")} accessibilityLabel="Esenivo" style={{width:52,height:52,borderRadius:18}}/>
          </View>
          <Text style={styles.eyebrow}>ESENIVO HESABI</Text>
          <Text style={styles.title}>
            {recovering?"Şifreni kurtar":confirming?"Yeni şifreni belirle":registering ? "Sağlık yolculuğuna katıl." : "Tekrar hoş geldin."}
          </Text>
          <Text style={styles.subtitle}>
            Hesabını yönet ve hareket ilerlemeni takip et. Sağlık günlükleri bu cihazda kalır.
          </Text>
          {mode==="login" && (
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
                    setError("");setMessage("");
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
            {mode==="login"&&<Pressable accessibilityRole="button" onPress={()=>{setMode("recover");setError("");setMessage("");setPassword("");}} style={{paddingVertical:12}}><Text style={{color:"#145B54",fontWeight:"700",fontSize:14}}>Şifremi unuttum</Text></Pressable>}
            {(recovering||confirming)&&<Pressable accessibilityRole="button" onPress={()=>{setMode("login");setError("");setMessage("");setToken("");setPassword("");}} style={{paddingVertical:12}}><Text style={{color:"#145B54",fontWeight:"700"}}>Girişe dön</Text></Pressable>}
            {!!message&&<Text accessibilityRole="alert" style={{color:"#145B54",fontSize:14,marginBottom:12}}>{message}</Text>}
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

            {!confirming&&<View style={styles.fieldGroup}>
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
            </View>}
            {confirming&&<View style={styles.fieldGroup}><Text style={styles.label}>E-posta sıfırlama kodu</Text><TextInput accessibilityLabel="Sıfırlama kodu" value={token} onChangeText={setToken} autoCapitalize="none" autoCorrect={false} maxLength={100} style={styles.input}/></View>}
            {!recovering&&<View style={styles.fieldGroup}>
              <Text style={styles.label}>{confirming?"Yeni şifre":"Şifre"}</Text>
              <TextInput
                autoComplete={registering||confirming ? "new-password" : "current-password"}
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
            </View>}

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
                  Esenivo’nun eğitim ve kayıt amaçlı olduğunu; kişisel sağlık bilgilerini yapay zekâya göndermemem gerektiğini ve sağlık kayıtlarının bu cihazda tutulduğunu anladım.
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
                  {recovering?"Sıfırlama kodu gönder":confirming?"Şifremi güncelle":registering ? "Güvenli hesap oluştur" : "Giriş yap"}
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
    </AppScreen>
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
    backgroundColor: "#1B5C56",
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
    backgroundColor: "#F6FBF7",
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
  modeActive: { backgroundColor: "#F6FBF7", elevation: 1 },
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
  checked: { backgroundColor: "#1B5C56", borderColor: "#24665E" },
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
    backgroundColor: "#1B5C56",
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

