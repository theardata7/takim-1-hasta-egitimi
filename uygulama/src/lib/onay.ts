import { Alert, Platform } from "react-native";

export function onayIste(mesaj: string, onay: () => void) {
  if (Platform.OS === "web") {
    if (globalThis.confirm(mesaj)) onay();
    return;
  }

  Alert.alert("Onay", mesaj, [
    { text: "Vazgeç", style: "cancel" },
    { text: "Gönder", onPress: onay },
  ]);
}
