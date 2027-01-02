import { AppText as Text } from "../components/accessibility";
import { AppScreen } from "../components/app-ui";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, StyleSheet} from "react-native";
import {Pressable, ScrollView, TextInput, View} from "../components/indigo-primitives";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import {
  medicineTakenKey,
  parseMedicineStorage,
  validateMedicineDraft,
  type MedicineRecord,
} from "../data/medicines.cjs";
import {
  cancelMedicineReminders,
  notificationPermissionStatus,
  scheduleMedicineReminders,
} from "../features/medicine-notifications";
import {
  accountStorageKey,
  migrateLegacyGuestValue,
} from "../services/account-storage";

const STORAGE_KEY = "@iyi-yasam/ilaclarim-v1";

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "Beklenmeyen bir hata oluştu.";
}

export default function IlaclarimEkrani() {
  const [medicines, setMedicines] = useState<MedicineRecord[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const [editing, setEditing] = useState<MedicineRecord | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState("");
  const [timesInput, setTimesInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [notificationStatus, setNotificationStatus] = useState(
    Platform.OS === "web" ? "Web bildirimleri desteklenmiyor." : "İzin durumu kontrol ediliyor."
  );

  const today = localDateKey();
  const sortedMedicines = useMemo(
    () => [...medicines].sort((a, b) => a.name.localeCompare(b.name, "tr")),
    [medicines]
  );

  const readMedicines = useCallback(async () => {
    const key = await accountStorageKey(STORAGE_KEY);
    await migrateLegacyGuestValue(key, STORAGE_KEY);
    const saved = await AsyncStorage.getItem(key);
    return parseMedicineStorage(saved);
  }, []);

  const loadMedicines = useCallback(async () => {
    try {
      setMedicines(await readMedicines());
      setLoadState("ready");
      setFeedback("");
    } catch (error) {
      setLoadState("error");
      setFeedback(`İlaç kayıtları yüklenemedi: ${errorText(error)}`);
    }
  }, [readMedicines]);

  useEffect(() => {
    let active = true;
    readMedicines()
      .then((records) => {
        if (!active) return;
        setMedicines(records);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadState("error");
        setFeedback(`İlaç kayıtları yüklenemedi: ${errorText(error)}`);
      });
    return () => {
      active = false;
    };
  }, [readMedicines]);

  useEffect(() => {
    if (Platform.OS === "web") return;
    let active = true;
    notificationPermissionStatus()
      .then(({ granted }) => {
        if (active) {
          setNotificationStatus(
            granted ? "Bildirim izni açık." : "Bildirim izni henüz verilmedi."
          );
        }
      })
      .catch(() => {
        if (active) setNotificationStatus("Bildirim izni kontrol edilemedi.");
      });
    return () => {
      active = false;
    };
  }, []);

  function openAddModal() {
    setEditing(null);
    setName("");
    setTimesInput("");
    setFeedback("");
    setModalVisible(true);
  }

  function openEditModal(medicine: MedicineRecord) {
    setEditing(medicine);
    setName(medicine.name);
    setTimesInput(medicine.times.join(", "));
    setFeedback("");
    setModalVisible(true);
  }

  async function persist(next: MedicineRecord[]) {
    const key = await accountStorageKey(STORAGE_KEY);
    await AsyncStorage.setItem(key, JSON.stringify(next));
    setMedicines(next);
  }

  async function restoreMedicineAfterFailedChange(
    medicine: MedicineRecord,
    newlyScheduledIds: string[]
  ) {
    let notificationIds = medicine.notificationIds;
    let canRestorePreviousReminders = true;

    try {
      await cancelMedicineReminders(newlyScheduledIds);
    } catch {
      notificationIds = [
        ...new Set([...medicine.notificationIds, ...newlyScheduledIds]),
      ];
      canRestorePreviousReminders = false;
    }

    let permissionGranted = true;
    if (canRestorePreviousReminders && medicine.notificationIds.length > 0) {
      const restored = await scheduleMedicineReminders(medicine.times);
      notificationIds = restored.ids;
      permissionGranted = restored.granted;
    }

    const restoredMedicine = { ...medicine, notificationIds };
    await persist(
      medicines.map((item) =>
        item.id === medicine.id ? restoredMedicine : item
      )
    );

    if (!canRestorePreviousReminders) {
      throw new Error(
        "Yeni hatırlatmalar iptal edilemedi; bildirim kimlikleri kaydedildi ve sonraki düzenlemede tekrar denenebilir."
      );
    }
    if (!permissionGranted) {
      throw new Error(
        "Önceki hatırlatmalar bildirim izni olmadığı için yeniden kurulamadı."
      );
    }
  }

  async function saveMedicine() {
    if (saving || loadState !== "ready") return;

    const draft = validateMedicineDraft(name, timesInput);
    if ("error" in draft) {
      setFeedback(draft.error);
      return;
    }

    setSaving(true);
    setFeedback("");
    try {
      const previous = editing;
      if (previous) {
        await cancelMedicineReminders(previous.notificationIds);
      }

      let scheduled: Awaited<ReturnType<typeof scheduleMedicineReminders>>;
      try {
        scheduled = await scheduleMedicineReminders(draft.times);
      } catch (error) {
        if (previous) {
          try {
            await restoreMedicineAfterFailedChange(previous, []);
          } catch (rollbackError) {
            throw new Error(
              `${errorText(error)} Önceki hatırlatmaları geri yükleme de başarısız oldu: ${errorText(rollbackError)}`
            );
          }
        }
        throw error;
      }

      const updated: MedicineRecord = {
        id: previous?.id || createId(),
        name: draft.name,
        times: draft.times,
        taken: previous?.taken || [],
        notificationIds: scheduled.ids,
        createdAt: previous?.createdAt || new Date().toISOString(),
      };
      const next = previous
        ? medicines.map((medicine) =>
            medicine.id === previous.id ? updated : medicine
          )
        : [...medicines, updated];

      try {
        await persist(next);
      } catch (error) {
        if (previous) {
          try {
            await restoreMedicineAfterFailedChange(previous, scheduled.ids);
          } catch (rollbackError) {
            throw new Error(
              `${errorText(error)} Önceki kayıt ve hatırlatmaları geri yükleme de başarısız oldu: ${errorText(rollbackError)}`
            );
          }
        } else {
          await cancelMedicineReminders(scheduled.ids);
        }
        throw error;
      }

      setModalVisible(false);
      if (Platform.OS === "web") {
        setFeedback("İlaç kaydı kaydedildi. Bu platformda yerel hatırlatma bildirimi desteklenmiyor.");
      } else if (draft.times.length > 0 && !scheduled.granted) {
        setFeedback(
          "İlaç kaydı kaydedildi; bildirim izni verilmediği için hatırlatma kurulmadı."
        );
        setNotificationStatus("Bildirim izni kapalı.");
      } else if (draft.times.length > 0) {
        setFeedback("İlaç kaydı ve yerel hatırlatmaları kaydedildi.");
        setNotificationStatus("Bildirim izni açık.");
      } else {
        setFeedback("İlaç kaydı kaydedildi. Hatırlatma saati eklenmedi.");
      }
    } catch (error) {
      setFeedback(`Kayıt tamamlanamadı: ${errorText(error)}`);
    } finally {
      setSaving(false);
    }
  }

  async function deleteMedicine(medicine: MedicineRecord) {
    if (saving) return;
    setSaving(true);
    setFeedback("");
    try {
      await cancelMedicineReminders(medicine.notificationIds);
      try {
        await persist(medicines.filter((item) => item.id !== medicine.id));
      } catch (error) {
        try {
          await restoreMedicineAfterFailedChange(medicine, []);
        } catch (rollbackError) {
          throw new Error(
            `${errorText(error)} Silme işlemi geri alınırken hatırlatmalar kurtarılamadı: ${errorText(rollbackError)}`
          );
        }
        throw error;
      }
    } catch (error) {
      setFeedback(`İlaç kaydı silinemedi: ${errorText(error)}`);
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(medicine: MedicineRecord) {
    if (Platform.OS === "web") {
      if (globalThis.confirm(`“${medicine.name}” kaydını silmek istiyor musun?`)) {
        void deleteMedicine(medicine);
      }
      return;
    }

    Alert.alert(
      "İlaç kaydını sil",
      `"${medicine.name}" kaydı ve hatırlatmaları silinsin mi?`,
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: () => void deleteMedicine(medicine),
        },
      ]
    );
  }

  async function toggleTaken(medicine: MedicineRecord, time?: string) {
    if (saving || loadState !== "ready") return;
    const key = medicineTakenKey(today, time);
    const taken = medicine.taken.includes(key)
      ? medicine.taken.filter((entry) => entry !== key)
      : [...medicine.taken, key];
    const updated = { ...medicine, taken };
    const next = medicines.map((item) =>
      item.id === medicine.id ? updated : item
    );

    setSaving(true);
    try {
      await persist(next);
      setFeedback("Kullanım kaydı güncellendi.");
    } catch (error) {
      setFeedback(`Kullanım kaydı saklanamadı: ${errorText(error)}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppScreen style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Önceki ekrana dön"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹ Geri</Text>
        </Pressable>

        <Text style={styles.eyebrow}>GÜNLÜK RUTİN</Text>
        <Text style={styles.title}>İlaçlarım 💊</Text>
        <Pressable accessibilityRole="button" onPress={()=>router.navigate("/eczaneler")} style={{alignSelf:"flex-start",backgroundColor:"#DDF4E8",borderRadius:16,padding:12,marginTop:10}}><Text style={{color:"#12383D",fontWeight:"700"}}>Yakındaki ve nöbetçi eczaneler →</Text></Pressable>
        <Text style={styles.subtitle}>
          Kendi sağlık uzmanından aldığın ilaç adı ve saat bilgilerini
          kaydedebilirsin.
        </Text>

        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Önemli bilgi</Text>
          <Text style={styles.noticeText}>
            Bu ekran ilaç veya doz önermez. Kullanım planını yalnızca hekimin
            ya da eczacın belirlemelidir. Kayıtlar bu cihazda saklanır.
          </Text>
        </View>

        <View style={styles.reminderStatus}>
          <Text style={styles.statusIcon}>◷</Text>
          <View style={styles.statusCopy}>
            <Text style={styles.statusTitle}>Hatırlatma durumu</Text>
            <Text style={styles.statusText}>{notificationStatus}</Text>
            {Platform.OS !== "web" ? (
              <Text style={styles.statusHint}>
                Bildirimlerin zamanı cihazın izin ve güç ayarlarına göre
                değişebilir.
              </Text>
            ) : null}
          </View>
        </View>

        {feedback ? (
          <View
            accessibilityRole="alert"
            style={[
              styles.feedback,
              feedback.includes("tamamlanamadı") ||
              feedback.includes("saklanamadı") ||
              feedback.includes("yüklenemedi")
                ? styles.feedbackError
                : styles.feedbackSuccess,
            ]}
          >
            <Text style={styles.feedbackText}>{feedback}</Text>
          </View>
        ) : null}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Bugünkü ilaç listem</Text>
            <Text style={styles.sectionHint}>
              {medicines.length} kayıt
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Yeni ilaç kaydı ekle"
            style={styles.addButton}
            onPress={openAddModal}
            disabled={loadState !== "ready" || saving}
          >
            <Text style={styles.addButtonText}>＋ Ekle</Text>
          </Pressable>
        </View>

        {loadState === "loading" ? (
          <View style={styles.emptyCard}>
            <ActivityIndicator color="#0F766E" />
            <Text style={styles.emptyText}>Kayıtlar yükleniyor...</Text>
          </View>
        ) : loadState === "error" ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Kayıtlar açılamadı</Text>
            <Pressable style={styles.retryButton} onPress={() => void loadMedicines()}>
              <Text style={styles.retryText}>Yeniden dene</Text>
            </Pressable>
          </View>
        ) : sortedMedicines.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>＋</Text>
            <Text style={styles.emptyTitle}>Henüz kayıt eklenmedi</Text>
            <Text style={styles.emptyText}>
              İlaç adını ve sağlık uzmanından aldığın saatleri kendin ekle.
            </Text>
          </View>
        ) : (
          sortedMedicines.map((medicine) => {
            return (
              <View key={medicine.id} style={styles.medicineCard}>
                <View style={styles.medicineHeader}>
                  <View style={styles.medicineIcon}>
                    <Text style={styles.medicineIconText}>✚</Text>
                  </View>
                  <View style={styles.medicineTitleWrap}>
                    <Text style={styles.medicineName}>{medicine.name}</Text>
                    <Text style={styles.medicineMeta}>
                      {medicine.times.length
                        ? `${medicine.times.length} kayıtlı hatırlatma saati`
                        : "Hatırlatma saati eklenmedi"}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${medicine.name} kaydını düzenle`}
                    onPress={() => openEditModal(medicine)}
                    disabled={saving}
                    style={styles.actionButton}
                  >
                    <Text style={styles.editText}>Düzenle</Text>
                  </Pressable>
                </View>

                {medicine.times.length > 0 ? (
                  medicine.times.map((time) => {
                    const taken = medicine.taken.includes(
                      medicineTakenKey(today, time)
                    );
                    return (
                      <View key={time} style={styles.timeRow}>
                        <Text style={styles.timeText}>◷  {time}</Text>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`${time} hatırlatması için kullanım kaydını ${taken ? "geri al" : "işaretle"}`}
                          onPress={() => void toggleTaken(medicine, time)}
                          disabled={saving}
                          style={[
                            styles.takenButton,
                            taken && styles.takenButtonDone,
                          ]}
                        >
                          <Text
                            style={[
                              styles.takenButtonText,
                              taken && styles.takenButtonTextDone,
                            ]}
                          >
                            {taken ? "✓ Kaydedildi" : "Kullanıldı"}
                          </Text>
                        </Pressable>
                      </View>
                    );
                  })
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => void toggleTaken(medicine)}
                    disabled={saving}
                    style={[
                      styles.takenButton,
                      medicine.taken.includes(medicineTakenKey(today)) &&
                        styles.takenButtonDone,
                    ]}
                  >
                    <Text style={styles.takenButtonText}>
                      {medicine.taken.includes(medicineTakenKey(today))
                        ? "✓ Bugün kaydedildi"
                        : "Bugünkü kullanımı kaydet"}
                    </Text>
                  </Pressable>
                )}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${medicine.name} kaydını sil`}
                  style={styles.deleteButton}
                  onPress={() => confirmDelete(medicine)}
                  disabled={saving}
                >
                  <Text style={styles.deleteText}>Kaydı sil</Text>
                </Pressable>
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalCard}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.modalEyebrow}>
                {editing ? "KAYDI DÜZENLE" : "YENİ KAYIT"}
              </Text>
              <Text style={styles.modalTitle}>
                {editing ? "İlaç bilgilerini düzenle" : "İlaç ekle"}
              </Text>

              <Text style={styles.inputLabel}>İlaç adı</Text>
              <TextInput
                accessibilityLabel="İlaç adı"
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Kendi ilaç adını gir"
                placeholderTextColor="#82928E"
                maxLength={100}
                autoCapitalize="sentences"
                returnKeyType="next"
              />

              <Text style={styles.inputLabel}>Hatırlatma saatleri (isteğe bağlı)</Text>
              <TextInput
                accessibilityLabel="Hatırlatma saatleri"
                style={styles.input}
                value={timesInput}
                onChangeText={setTimesInput}
                placeholder="Örn. 08:00, 20:30"
                placeholderTextColor="#82928E"
                maxLength={80}
                keyboardType="numbers-and-punctuation"
                returnKeyType="done"
              />
              <Text style={styles.helperText}>
                Saatleri virgülle ayır. Yalnızca sağlık uzmanının verdiği plana
                göre gir; doz bilgisi ekleme.
              </Text>

              <View style={styles.modalActions}>
                <Pressable
                  style={styles.cancelButton}
                  onPress={() => setModalVisible(false)}
                  disabled={saving}
                >
                  <Text style={styles.cancelText}>Vazgeç</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  style={[styles.saveButton, saving && styles.disabledButton]}
                  onPress={() => void saveMedicine()}
                  disabled={saving || loadState !== "ready"}
                >
                  {saving ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.saveText}>Kaydet</Text>
                  )}
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor:"#12383D" },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
  },
  backButton: { alignSelf: "flex-start", paddingVertical: 10, marginBottom: 18 },
  backText: { color:"#DDF4E8", fontSize: 16, fontWeight: "800" },
  eyebrow: {
    color:"#BAE4CC",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.6,
  },
  title: { color:"#F5FFFC", fontSize: 26, fontWeight: "900", marginTop: 8 },
  subtitle: { color:"#D2E9E1", fontSize: 14, lineHeight: 22, marginTop: 8 },
  notice: {
    backgroundColor: "#FFF4E4",
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#F2DFBF",
  },
  noticeTitle: { color: "#795517", fontSize: 14, fontWeight: "900" },
  noticeText: { color: "#765F39", fontSize: 12, lineHeight: 19, marginTop: 6 },
  reminderStatus: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F4F1",
    borderRadius: 15,
    padding: 14,
    marginTop: 12,
  },
  statusIcon: { color: "#24665E", fontSize: 23, marginRight: 12 },
  statusCopy: { flex: 1 },
  statusTitle: { color: "#1F504D", fontSize: 12, fontWeight: "900" },
  statusText: { color: "#557B76", fontSize: 12, marginTop: 3 },
  statusHint: { color: "#718782", fontSize: 11, lineHeight: 16, marginTop: 4 },
  feedback: { padding: 13, borderRadius: 13, marginTop: 12 },
  feedbackSuccess: { backgroundColor: "#E4F6F2" },
  feedbackError: { backgroundColor: "#FDECEC" },
  feedbackText: { color: "#365B58", fontSize: 13, lineHeight: 19 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 28,
    marginBottom: 14,
  },
  sectionTitle: { color:"#F5FFFC", fontSize: 19, fontWeight: "900" },
  sectionHint: { color:"#D2E9E1", fontSize: 12, marginTop: 4 },
  addButton: {
    backgroundColor: "#1B5C56",
    borderRadius: 13,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },
  addButtonText: { color: "#FFFFFF", fontWeight: "900", fontSize: 13 },
  emptyCard: {
    minHeight: 155,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F6FBF7",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E7EFEC",
    padding: 24,
  },
  emptyIcon: {
    color: "#24665E",
    fontSize: 30,
    fontWeight: "700",
    marginBottom: 8,
  },
  emptyTitle: { color: "#2A4542", fontSize: 15, fontWeight: "900" },
  emptyText: {
    color: "#738782",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#1B5C56",
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 14,
  },
  retryText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  medicineCard: {
    backgroundColor: "#F6FBF7",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E7EFEC",
    padding: 16,
    marginBottom: 12,
  },
  medicineHeader: { flexDirection: "row", alignItems: "center", marginBottom: 13 },
  medicineIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#EEEAFE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  medicineIconText: { color: "#6555B5", fontSize: 22, fontWeight: "900" },
  medicineTitleWrap: { flex: 1 },
  medicineName: { color: "#203B3A", fontSize: 15, fontWeight: "900" },
  medicineMeta: { color: "#84938F", fontSize: 11, marginTop: 4 },
  actionButton: { paddingHorizontal: 8, paddingVertical: 8 },
  editText: { color: "#24665E", fontWeight: "800", fontSize: 12 },
  timeRow: {
    minHeight: 46,
    borderTopWidth: 1,
    borderTopColor: "#EFF3F2",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  timeText: { color: "#3D5A56", fontSize: 14, fontWeight: "800" },
  takenButton: {
    backgroundColor: "#E8F4F1",
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 9,
    alignSelf: "flex-start",
    marginTop: 6,
    marginBottom: 4,
  },
  takenButtonDone: { backgroundColor: "#1B5C56" },
  takenButtonText: { color: "#176B70", fontSize: 11, fontWeight: "900" },
  takenButtonTextDone: { color: "#FFFFFF" },
  deleteButton: {
    alignSelf: "flex-end",
    paddingVertical: 8,
    paddingHorizontal: 5,
    marginTop: 4,
  },
  deleteText: { color: "#B42318", fontSize: 12, fontWeight: "800" },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(12, 35, 38, 0.42)",
  },
  modalCard: {
    width: "100%",
    maxWidth: 620,
    maxHeight: "90%",
    alignSelf: "center",
    backgroundColor: "#F6FBF7",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 22,
    paddingTop: 25,
    paddingBottom: 28,
  },
  modalEyebrow: {
    color: "#24665E",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  modalTitle: {
    color: "#12383D",
    fontSize: 22,
    fontWeight: "900",
    marginTop: 7,
    marginBottom: 18,
  },
  inputLabel: {
    color: "#36524E",
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 7,
    marginTop: 10,
  },
  input: {
    minHeight: 48,
    backgroundColor: "#F7FAF9",
    borderWidth: 1,
    borderColor: "#DCE7E3",
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: "#203B3A",
    fontSize: 16,
  },
  helperText: { color: "#788B86", fontSize: 11, lineHeight: 17, marginTop: 7 },
  modalActions: { flexDirection: "row", gap: 10, marginTop: 22 },
  cancelButton: {
    flex: 1,
    minHeight: 48,
    backgroundColor: "#F0F4F2",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: { color: "#4D6560", fontSize: 14, fontWeight: "800" },
  saveButton: {
    flex: 1,
    minHeight: 48,
    backgroundColor: "#1B5C56",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" },
  disabledButton: { opacity: 0.6 },
});

