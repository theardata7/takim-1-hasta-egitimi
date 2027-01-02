import { clampModelZoom, maxModelZoom } from "../data/model-viewport.cjs";
import { AppText as Text } from "../components/accessibility";
import { AppScreen } from "../components/app-ui";
import React, { useEffect, useMemo, useState } from "react";
import {ActivityIndicator, Alert, KeyboardAvoidingView, Linking, Modal, Platform, StyleSheet} from "react-native";
import {Pressable, ScrollView, TextInput, View} from "../components/indigo-primitives";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import {
  PHASES,
  PROGRAM_DAYS,
  type ActivityDay,
  type ExercisePlan,
} from "../data/activity-program.cjs";
import {
  createEmptyProgress,
  getActivitySummary,
  getLastSevenDays,
  mergeActivityProgress,
  parseActivityProgress,
  recordCompletedDay,
  type ActivityProgress,
} from "../data/activity-progress.cjs";
import {
  cancelActivityReminder,
  REMINDER_STORAGE_KEY,
  scheduleActivityReminder,
} from "../features/activity-reminders";
import {
  fetchActivityProgress,
  getStoredUser,
  persistActivityProgress,
  fetchPublicActivityProgram,
} from "../services/auth-client";
import {
  accountStorageKey,
  migrateLegacyGuestValue,
} from "../services/account-storage";
import { ExerciseAvatar } from "../components/exercise-avatar";
import { ExerciseModel3D } from "../components/exercise-model-3d";
import { useResponsiveWidth } from "../hooks/use-responsive-width";
import { ExerciseHowTo } from "../components/exercise-how-to";
import { getExerciseGuide } from "../data/exercise-guides.cjs";

const STORAGE_KEY = "@iyi-yasam/activity-progress-v1";
const WHATSAPP_URL =
  "https://wa.me/?text=" +
  encodeURIComponent(
    "Merhaba, Esenivo uygulamasındaki 60 günlük fiziksel aktivite programını tamamladım. 360 günlük program hakkında bilgi almak istiyorum."
  );
const MEDICAL_NOTICE =
  "Bu içerik başlangıç seviyesinde genel eğitim/prototip programıdır; tıbbi rehabilitasyon, tanı veya tedavi değildir. Program sağlık uzmanı incelemesinden geçmemiştir. Bilinen bir sağlık durumun, yakın zamanda geçirdiğin ameliyat, gebelik veya hareket kısıtlılığın varsa başlamadan önce sağlık uzmanına danış.";

type SessionStep = {
  movement: ExercisePlan;
  setNumber: number;
  totalSets: number;
  isRest: boolean;
  seconds: number;
};

function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function targetSeconds(target: string) {
  const minutes = target.match(/(\d+)\s*dakika/);
  if (minutes) return Math.max(10, Number(minutes[1]) * 60);
  const seconds = target.match(/(\d+)\s*saniye/);
  if (seconds) return Math.max(10, Number(seconds[1]));
  return 30;
}

function sessionStepsForDay(day: ActivityDay): SessionStep[] {
  const steps: SessionStep[] = [];
  for (const movement of day.warmup) {
    steps.push({
      movement,
      setNumber: 1,
      totalSets: 1,
      isRest: false,
      seconds: targetSeconds(movement.target),
    });
  }
  day.exercises.forEach((movement) => {
    const totalSets = movement.sets || 1;
    for (let set = 1; set <= totalSets; set += 1) {
      steps.push({
        movement,
        setNumber: set,
        totalSets,
        isRest: false,
        seconds: targetSeconds(movement.target),
      });
      if (movement.restSeconds > 0) {
        steps.push({
          movement,
          setNumber: set,
          totalSets,
          isRest: true,
          seconds: movement.restSeconds,
        });
      }
    }
  });
  for (const movement of day.cooldown) {
    steps.push({
      movement,
      setNumber: 1,
      totalSets: 1,
      isRest: false,
      seconds: targetSeconds(movement.target),
    });
  }
  return steps;
}

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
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
      style={({ pressed }) => [
        styles.button,
        secondary && styles.buttonSecondary,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
      ]}
    >
      <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary]}>
        {label}
      </Text>
    </Pressable>
  );
}

function MovementCard({
  movement,
  onPreview,
}: {
  movement: ExercisePlan;
  onPreview: (movement: ExercisePlan) => void;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  return (
    <View style={styles.movementCard}>
      <View style={styles.movementHeading}>
        <View style={styles.movementIcon}>
          <Text style={styles.movementIconText}>{movement.icon}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.movementName}>{movement.name}</Text>
          <Text style={styles.movementDose}>
            {movement.sets ? `${movement.sets} set · ` : ""}
            {movement.target}
            {movement.restSeconds ? ` · ${movement.restSeconds} sn dinlen` : ""}
          </Text>
        </View>
      </View>
      <View style={styles.compactActions}>
        <Pressable accessibilityRole="button" accessibilityState={{expanded:detailsOpen}} onPress={() => setDetailsOpen(value => !value)} style={styles.compactPrimary}>
          <Text style={styles.compactPrimaryText}>{detailsOpen ? "Rehberi gizle ↑" : "Hareketi nasıl yaparım? ↓"}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => onPreview(movement)} style={styles.compactSecondary}>
          <Text style={styles.compactSecondaryText}>Kas haritası ↗</Text>
        </Pressable>
      </View>
      {detailsOpen && (
        <View style={styles.guidePanel}>
          <ExerciseHowTo movement={movement} />
          <Text style={styles.bodyText}>{movement.form}</Text>
          <Text style={styles.alternativeText}>Daha hafif seçenek: {movement.alternative}</Text>
          <Text style={styles.accessibilityNote}>
            Ağrı, baş dönmesi, göğüs ağrısı veya ciddi nefes darlığında dur.
            Bu genel eğitim içeriği kişiye özel egzersiz önerisi değildir.
          </Text>
        </View>
      )}
    </View>
  );
}

export default function ActivityScreen() {
  const { width } = useResponsiveWidth();
  const desktop = width >= 900;
  const [progress, setProgress] = useState<ActivityProgress>(
    createEmptyProgress()
  );
  const [activityDays, setActivityDays] =
    useState<ActivityDay[]>(PROGRAM_DAYS);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const [feedback, setFeedback] = useState("");
  const [selectedDayNumber, setSelectedDayNumber] = useState<number | null>(null);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [sessionIndex, setSessionIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(30);
  const [running, setRunning] = useState(false);
  const [finishedSteps, setFinishedSteps] = useState<number[]>([]);
  const [reminderTime, setReminderTime] = useState("08:00");
  const [reminderId, setReminderId] = useState<string | null>(null);
  const [milestone, setMilestone] = useState<number | null>(null);
  const [previewMovement, setPreviewMovement] = useState<ExercisePlan | null>(
    null
  );
  const [anatomyView,setAnatomyView]=useState<"front"|"back">("front");
  const [anatomyZoom,setAnatomyZoom]=useState(1);
  const [anatomyMode,setAnatomyMode]=useState<"atlas"|"model">("model");
  const [progressStorageKey, setProgressStorageKey] = useState(STORAGE_KEY);
  const [phaseFilter, setPhaseFilter] = useState<number | null>(null);
  const [showCompleted, setShowCompleted] = useState(true);

  const summary = useMemo(() => getActivitySummary(progress), [progress]);
  const week = useMemo(() => getLastSevenDays(progress), [progress]);
  const selectedDay = useMemo(
    () =>
      selectedDayNumber
        ? activityDays.find((day) => day.day === selectedDayNumber) || null
        : null,
    [activityDays, selectedDayNumber]
  );
  const sessionSteps = useMemo(
    () => (selectedDay ? sessionStepsForDay(selectedDay) : []),
    [selectedDay]
  );
  const activeStep = sessionSteps[sessionIndex];
  const sessionFinished = sessionOpen && sessionIndex >= sessionSteps.length;

  useEffect(() => {
    let active = true;
    (async () => {
      const key = await accountStorageKey(STORAGE_KEY);
      await migrateLegacyGuestValue(key, STORAGE_KEY);
      const [savedProgress, savedReminder] = await Promise.all([
        AsyncStorage.getItem(key),
        AsyncStorage.getItem(REMINDER_STORAGE_KEY),
      ]);
      let loadedProgress = parseActivityProgress(savedProgress);
      let syncWarning = "";
      try {
        const remoteProgram = await fetchPublicActivityProgram();
        const updatedDays = PROGRAM_DAYS.map((day) => {
          const remoteDay = remoteProgram.days.find(
            (item) => item.day === day.day
          );
          if (!remoteDay) return day;
          return {
            ...day,
            title:
              typeof remoteDay.title === "string" &&
              remoteDay.title.trim().length > 0
                ? remoteDay.title
                : day.title,
            motivation:
              typeof remoteDay.motivation === "string" &&
              remoteDay.motivation.trim().length > 0
                ? remoteDay.motivation
                : day.motivation,
            durationMinutes:
              typeof remoteDay.durationMinutes === "number" &&
              Number.isInteger(remoteDay.durationMinutes) &&
              remoteDay.durationMinutes >= 1 &&
              remoteDay.durationMinutes <= 180
                ? remoteDay.durationMinutes
                : day.durationMinutes,
          };
        });
        if (active && updatedDays.length === 60) setActivityDays(updatedDays);
      } catch (error) {
        syncWarning =
          error instanceof Error
            ? `Program sunucuya bağlanamadı; uygulama içindeki program gösteriliyor. ${error.message}`
            : "Program sunucuya bağlanamadı; uygulama içindeki program gösteriliyor.";
      }
      const user = await getStoredUser();
      if (user) {
        try {
          const remoteProgress = await fetchActivityProgress<ActivityProgress>();
          if (remoteProgress) {
            const parsedRemote = parseActivityProgress(
              JSON.stringify(remoteProgress)
            );
            loadedProgress = mergeActivityProgress(
              loadedProgress,
              parsedRemote
            );
            await AsyncStorage.setItem(key, JSON.stringify(loadedProgress));
            if (JSON.stringify(loadedProgress) !== JSON.stringify(parsedRemote)) {
              await persistActivityProgress(loadedProgress);
            }
          } else {
            await persistActivityProgress(loadedProgress);
          }
        } catch (error) {
          syncWarning = [
            syncWarning,
            error instanceof Error
              ? `Cihazdaki ilerleme yüklendi; hesap eşitlemesi yapılamadı: ${error.message}`
              : "Cihazdaki ilerleme yüklendi; hesap eşitlemesi yapılamadı."
          ].filter(Boolean).join(" ");
        }
      }
      if (active) {
        setProgressStorageKey(key);
        setProgress(loadedProgress);
        setSelectedDayNumber(null);
        setReminderId(savedReminder);
        setLoadState("ready");
        setFeedback(syncWarning);
      }
    })()
      .catch((error: unknown) => {
        if (!active) return;
        setLoadState("error");
        setFeedback(
          `Aktivite kayıtları yüklenemedi: ${
            error instanceof Error ? error.message : "Beklenmeyen hata."
          }`
        );
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!running || !activeStep) return;
    const timer = setInterval(() => {
      setRemainingSeconds((seconds) => {
        if (seconds <= 1) {
          setRunning(false);
          setFinishedSteps((finished) =>
            finished.includes(sessionIndex) ? finished : [...finished, sessionIndex]
          );
          setSessionIndex((index) => index + 1);
          const next = sessionSteps[sessionIndex + 1];
          return next?.seconds || 0;
        }
        return seconds - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeStep, running, sessionIndex, sessionSteps]);

  async function retryLoad() {
    setLoadState("loading");
    try {
      const saved = await AsyncStorage.getItem(progressStorageKey);
      let loaded = parseActivityProgress(saved);
      let syncWarning = "";
      const user = await getStoredUser();
      if (user) {
        try {
          const remoteProgress = await fetchActivityProgress<ActivityProgress>();
          if (remoteProgress) {
            const parsedRemote = parseActivityProgress(
              JSON.stringify(remoteProgress)
            );
            loaded = mergeActivityProgress(loaded, parsedRemote);
            await AsyncStorage.setItem(
              progressStorageKey,
              JSON.stringify(loaded)
            );
            if (JSON.stringify(loaded) !== JSON.stringify(parsedRemote)) {
              await persistActivityProgress(loaded);
            }
          } else {
            await persistActivityProgress(loaded);
          }
        } catch (error) {
          syncWarning =
            error instanceof Error
              ? `Cihazdaki ilerleme yüklendi; hesap eşitlemesi yapılamadı: ${error.message}`
              : "Cihazdaki ilerleme yüklendi; hesap eşitlemesi yapılamadı.";
        }
      }
      setProgress(loaded);
      setSelectedDayNumber(null);
      setLoadState("ready");
      setFeedback(syncWarning);
    } catch (error) {
      setLoadState("error");
      setFeedback(
        `Aktivite kayıtları yüklenemedi: ${
          error instanceof Error ? error.message : "Beklenmeyen hata."
        }`
      );
    }
  }

  function openSession(day: ActivityDay) {
    if (loadState !== "ready") return;
    const firstStep = sessionStepsForDay(day)[0];
    setSelectedDayNumber(day.day);
    setSessionIndex(0);
    setRemainingSeconds(firstStep?.seconds || 0);
    setFinishedSteps([]);
    setRunning(false);
    setSessionOpen(true);
    setFeedback("");
  }

  function finishDay() {
    if (!selectedDay || !sessionFinished) return;
    const next = recordCompletedDay(
      progress,
      selectedDay.day,
      localDateKey(),
      selectedDay.durationMinutes,
      selectedDay.exercises.length
    );
    AsyncStorage.setItem(progressStorageKey, JSON.stringify(next))
      .then(async () => {
        const previous = progress.completedDays.length;
        setProgress(next);
        setSessionOpen(false);
        let syncWarning = "";
        try {
          if (await getStoredUser()) {
            await persistActivityProgress(next);
          }
        } catch (error) {
          syncWarning =
            error instanceof Error
              ? ` Hesap eşitlemesi yapılamadı: ${error.message}`
              : " Hesap eşitlemesi yapılamadı.";
        }
        const achieved = [7, 15, 30, 45, 60].find(
          (target) => previous < target && next.completedDays.length >= target
        );
        if (achieved) setMilestone(achieved);
        if (syncWarning) {
          setFeedback(
            `${selectedDay.day}. gün bu cihazda kaydedildi.${syncWarning}`
          );
        } else if (!achieved) {
          setFeedback(`${selectedDay.day}. gün tamamlandı. Güzel iş!`);
        }
        setSelectedDayNumber(null);
      })
      .catch((error: unknown) => {
        setFeedback(
          `İlerleme kaydedilemedi: ${
            error instanceof Error ? error.message : "Beklenmeyen hata."
          }`
        );
      });
  }

  function askBeforeExercise() {
    if (!selectedDay) return;
    const message =
      "Egzersiz sırasında ağrı, baş dönmesi, göğüs ağrısı veya ciddi nefes darlığı olursa hemen dur. Şiddetli veya acil belirtilerde 112'yi ara. Başlamak istiyor musun?";
    if (Platform.OS === "web") {
      if (globalThis.confirm(message)) openSession(selectedDay);
      return;
    }
    Alert.alert("Güvenli hareket", message, [
      { text: "Şimdi değil", style: "cancel" },
      { text: "Başla", onPress: () => selectedDay && openSession(selectedDay) },
    ]);
  }

  async function setReminder() {
    if (Platform.OS === "web") {
      setFeedback("Web tarayıcısında yerel egzersiz bildirimi desteklenmiyor.");
      return;
    }
    try {
      const result = await scheduleActivityReminder(reminderTime.trim());
      if (!result.granted || !result.id) {
        setFeedback("Bildirim izni verilmedi; hatırlatma kurulmadı.");
        return;
      }
      await AsyncStorage.setItem(REMINDER_STORAGE_KEY, result.id);
      setReminderId(result.id);
      setFeedback(`Günlük hareket hatırlatması ${reminderTime} için kuruldu.`);
    } catch (error) {
      setFeedback(
        `Hatırlatma kurulamadı: ${
          error instanceof Error ? error.message : "Beklenmeyen hata."
        }`
      );
    }
  }

  async function removeReminder() {
    try {
      await cancelActivityReminder(reminderId);
      await AsyncStorage.removeItem(REMINDER_STORAGE_KEY);
      setReminderId(null);
      setFeedback("Günlük hareket hatırlatması kaldırıldı.");
    } catch (error) {
      setFeedback(
        `Hatırlatma kaldırılamadı: ${
          error instanceof Error ? error.message : "Beklenmeyen hata."
        }`
      );
    }
  }

  async function openWhatsApp() {
    try {
      await Linking.openURL(WHATSAPP_URL);
    } catch {
      setFeedback("WhatsApp bağlantısı açılamadı. Lütfen daha sonra tekrar dene.");
    }
  }

  function returnToHome() {
    router.replace("/");
  }

  return (
    <AppScreen style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.page, desktop && styles.pageDesktop]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topbar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ana sayfaya dön"
            onPress={returnToHome}
            style={styles.backButton}
          >
            <Text style={styles.backText}>‹ Geri</Text>
          </Pressable>
          <Text style={styles.eyebrow}>60 GÜNLÜK PROGRAM</Text>
          <Text style={styles.title}>
            Hareket programın
          </Text>
          <Text style={styles.subtitle}>
            Başlangıç seviyesine uygun, küçük adımlarla ilerleyen bir hareket
            alışkanlığı programı.
          </Text>
        </View>

        <View style={styles.safetyCard}>
          <Text style={styles.safetyTitle}>Önce güvenlik</Text>
          <Text style={styles.safetyText}>{MEDICAL_NOTICE}</Text>
          <Text style={styles.safetyText}>
            Hareket sırasında ağrı, baş dönmesi, göğüs ağrısı veya ciddi nefes
            darlığı olursa dur. Acil belirtilerde 112’yi ara. Dinlenebilir,
            hareketi atlayabilir veya daha hafif alternatifi seçebilirsin.
          </Text>
        </View>

        {loadState === "loading" ? (
          <View style={styles.stateCard}>
            <ActivityIndicator color="#24665E" />
            <Text style={styles.bodyText}>İlerlemen yükleniyor…</Text>
          </View>
        ) : loadState === "error" ? (
          <View style={styles.stateCard}>
            <Text style={styles.errorText}>{feedback}</Text>
            <Button label="Yeniden dene" onPress={() => void retryLoad()} />
          </View>
        ) : (
          <>
            <View style={[styles.hero, desktop && styles.heroDesktop]}>
              <View style={styles.progressRing}>
                <Text style={styles.progressNumber}>{summary.percent}%</Text>
                <Text style={styles.progressCaption}>tamamlandı</Text>
              </View>
              <View style={styles.heroCopy}>
                <Text style={styles.heroEyebrow}>60 GÜNLÜK HAREKET YOLCULUĞU</Text>
                <Text style={styles.heroTitle}>{summary.completedDays===60?"Hedef tamamlandı!": "Her hareket bir adım."}</Text>
                <Text style={styles.heroText}>{summary.completedDays} / 60 gün · {summary.remainingDays} gün kaldı</Text>
                <View style={styles.heroProgressTrack}><View style={[styles.heroProgressFill,{width:`${Math.max(0,Math.min(100,summary.percent))}%`}]}/></View>
                <View style={styles.heroMilestones}>{[1,15,30,45,60].map(day=><Text key={day} style={styles.heroMilestone}>{day}</Text>)}</View>
                {summary.nextDay ? <Pressable accessibilityRole="button" onPress={()=>setSelectedDayNumber(summary.nextDay)} style={styles.heroStart}><Text style={styles.heroStartText}>▶ {summary.nextDay}. günün programını incele</Text></Pressable>:null}
              </View>
            </View>

            <View style={styles.statsGrid}>
              {[
                ["✓", `${summary.completedDays}/60`, "Tamamlanan gün"],
                ["◷", `${summary.totalMinutes} dk`, "Toplam süre"],
                ["↗", `${summary.currentStreak} gün`, "Aktif seri"],
              ].map(([icon, value, label]) => (
                <View key={label} style={styles.statCard}>
                  <Text style={styles.statIcon}>{icon}</Text>
                  <Text style={styles.statValue}>{value}</Text>
                  <Text style={styles.statLabel}>{label}</Text>
                </View>
              ))}
            </View>

            <View style={styles.sectionHeader}>
              <View style={styles.flex}>
                <Text style={styles.sectionEyebrow}>BUGÜNÜN PROGRAMI</Text>
                <Text style={styles.sectionTitle}>
                  {summary.nextDay
                    ? `${summary.nextDay}. gün seni bekliyor`
                    : "60 günlük yolculuk tamamlandı"}
                </Text>
              </View>
            </View>

            {summary.nextDay ? (
              <View style={styles.todayCard}>
                <View style={styles.todayNumber}>
                  <Text style={styles.todayNumberText}>
                    {String(summary.nextDay).padStart(2, "0")}
                  </Text>
                  <Text style={styles.todayNumberCaption}>GÜN</Text>
                </View>
                <View style={styles.flex}>
                  <Text style={styles.phaseLabel}>
                    {activityDays.find((day) => day.day === summary.nextDay)?.phase}
                  </Text>
                  <Text style={styles.todayTitle}>
                    {activityDays.find((day) => day.day === summary.nextDay)?.title}
                  </Text>
                  <Text style={styles.bodyText}>
                    Yaklaşık {activityDays.find((day) => day.day === summary.nextDay)?.durationMinutes}{" "}
                    dakika ·                     {activityDays.find((day) => day.day === summary.nextDay)?.difficulty}
                  </Text>
                  <Text style={styles.todayMotivation}>
                    {activityDays.find((day) => day.day === summary.nextDay)?.motivation}
                  </Text>
                </View>
                <Button
                  label="Günü incele"
                  onPress={() => setSelectedDayNumber(summary.nextDay)}
                />
              </View>
            ) : (
              <View style={styles.completionCard}>
                <Text style={styles.completionEmoji}>🏅</Text>
                <Text style={styles.completionTitle}>
                  Tebrikler! 60 Günlük Yolculuğunu Tamamladın!
                </Text>
                <Text style={styles.bodyText}>
                  {summary.completedExercises} günlük egzersiz planı ve{" "}
                  {summary.totalMinutes} dakika planlı hareket kaydın var.
                </Text>
                <View style={styles.certificate}>
                  <Text style={styles.certificateLabel}>BAŞARI BELGESİ</Text>
                  <Text style={styles.certificateText}>
                    60 günlük hareket yolculuğunu tamamladın.
                  </Text>
                  <Text style={styles.certificateSmall}>
                    Bu belge tıbbi sonuç veya sağlık garantisi değildir.
                  </Text>
                </View>
                <Text style={styles.completionTitle}>
                  Yeni Bir Yolculuğa Hazır mısın?
                </Text>
                <Text style={styles.bodyText}>
                  İlerlemene ilişkin bilgi almak için oluşturulan hazır mesajı kendi seçtiğin uzman veya iletişim kişisine gönderebilirsin.
                </Text>
                <Button
                  label="Hazır mesajı WhatsApp’ta paylaş"
                  onPress={() => void openWhatsApp()}
                />
              </View>
            )}

            {!!feedback && (
              <Text accessibilityRole="alert" style={styles.feedback}>
                {feedback}
              </Text>
            )}

            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>İLERLEME TAKİBİ</Text>
                <Text style={styles.sectionTitle}>Bu haftaki hareketlerin</Text>
              </View>
            </View>
            <View style={styles.weekCard}>
              <View style={styles.weekBars}>
                {week.map((item) => (
                  <View key={item.date} style={styles.weekBarColumn}>
                    <View style={styles.weekBarTrack}>
                      <View
                        style={[
                          styles.weekBar,
                          item.completed > 0 && styles.weekBarActive,
                          {
                            height: item.completed
                              ? Math.max(16, Math.min(92, item.minutes * 2))
                              : 5,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.weekLabel}>{item.label}</Text>
                    <Text style={styles.weekMinutes}>
                      {item.completed ? `${item.minutes}m` : "·"}
                    </Text>
                  </View>
                ))}
              </View>
              <Text style={styles.bodyText}>
                Grafik yalnızca bu cihazda tamamlandı olarak kaydedilen
                programları gösterir.
              </Text>
            </View>

            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>BAŞARI ROZETLERİ</Text>
                <Text style={styles.sectionTitle}>Adımlarını kutla</Text>
              </View>
            </View>
            <View style={styles.badgesGrid}>
              {[7, 15, 30, 45, 60].map((target) => {
                const unlocked = summary.completedDays >= target;
                return (
                  <View
                    key={target}
                    style={[styles.badgeCard, !unlocked && styles.badgeLocked]}
                  >
                    <Text style={styles.badgeIcon}>{unlocked ? "✦" : "○"}</Text>
                    <Text style={styles.badgeTitle}>{target}. gün</Text>
                    <Text style={styles.badgeCaption}>
                      {unlocked ? "Kazanıldı" : "Henüz açılmadı"}
                    </Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>60 GÜNÜN TAMAMI</Text>
                <Text style={styles.sectionTitle}>Program takvimi</Text>
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.phaseFilters}>
              <Pressable accessibilityRole="button" accessibilityState={{selected:phaseFilter===null}} onPress={()=>setPhaseFilter(null)} style={[styles.phaseFilter,phaseFilter===null&&styles.phaseFilterActive]}><Text style={[styles.phaseFilterText,phaseFilter===null&&styles.phaseFilterTextActive]}>Tüm aşamalar</Text></Pressable>
              {PHASES.map(phase=><Pressable key={phase.start} accessibilityRole="button" accessibilityState={{selected:phaseFilter===phase.start}} onPress={()=>setPhaseFilter(phase.start)} style={[styles.phaseFilter,phaseFilter===phase.start&&styles.phaseFilterActive]}><Text style={[styles.phaseFilterText,phaseFilter===phase.start&&styles.phaseFilterTextActive]}>{phase.title}</Text></Pressable>)}
            </ScrollView>
            <Pressable accessibilityRole="checkbox" accessibilityState={{checked:showCompleted}} onPress={()=>setShowCompleted(v=>!v)} style={styles.completedToggle}><Text style={[styles.bodyText,{color:"#D2E9E1"}]}>{showCompleted?"☑":"☐"} Tamamlanan günleri göster</Text></Pressable>
            {PHASES.filter(phase=>phaseFilter===null||phaseFilter===phase.start).map((phase) => (
              <View key={phase.start} style={styles.phaseCard}>
                <View style={styles.phaseHeading}>
                  <View
                    style={[
                      styles.phaseDot,
                      { backgroundColor: phase.color },
                    ]}
                  />
                  <View>
                    <Text style={styles.phaseTitle}>{phase.title}</Text>
                    <Text style={styles.phaseDates}>
                      {phase.start}–{phase.end}. gün
                    </Text>
                  </View>
                </View>
                <View style={styles.phaseProgressRow}><Text style={styles.phaseProgressText}>{progress.completedDays.filter(day=>day>=phase.start&&day<=phase.end).length} / {phase.end-phase.start+1} gün tamamlandı</Text><Text style={styles.phaseProgressText}>{Math.round(100*progress.completedDays.filter(day=>day>=phase.start&&day<=phase.end).length/(phase.end-phase.start+1))}%</Text></View>
                <View style={styles.phaseProgressTrack}><View style={[styles.phaseProgressFill,{width:`${100*progress.completedDays.filter(day=>day>=phase.start&&day<=phase.end).length/(phase.end-phase.start+1)}%`,backgroundColor:phase.color}]}/></View>
                <View style={styles.daysGrid}>
                  {activityDays.filter(
                    (day) => day.day >= phase.start && day.day <= phase.end && (showCompleted || !progress.completedDays.includes(day.day))
                  ).map((day) => {
                    const complete = progress.completedDays.includes(day.day);
                    return (
                      <Pressable
                        key={day.day}
                        accessibilityRole="button"
                        accessibilityLabel={`${day.day}. gün, ${complete ? "tamamlandı" : day.title}`}
                        onPress={() => setSelectedDayNumber(day.day)}
                        style={[
                          styles.dayCell,
                          complete && styles.dayCellComplete,
                          day.day === summary.nextDay && styles.dayCellNext,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayCellNumber,
                            complete && styles.dayCellNumberComplete,
                          ]}
                        >
                          {complete ? "✓" : day.day}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}

            <View style={styles.reminderCard}>
              <View style={styles.flex}>
                <Text style={styles.reminderTitle}>Günlük hatırlatma</Text>
                <Text style={styles.bodyText}>
                  İstersen hareket için yerel bir bildirim ayarla.
                </Text>
              </View>
              <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
              >
                <TextInput
                  accessibilityLabel="Egzersiz hatırlatma saati"
                  value={reminderTime}
                  onChangeText={setReminderTime}
                  placeholder="08:00"
                  keyboardType="numbers-and-punctuation"
                  maxLength={5}
                  style={styles.timeInput}
                />
              </KeyboardAvoidingView>
              {reminderId ? (
                <Button
                  label="Hatırlatmayı kaldır"
                  onPress={() => void removeReminder()}
                  secondary
                />
              ) : (
                <Button
                  label="Hatırlatmayı kur"
                  onPress={() => void setReminder()}
                />
              )}
              {Platform.OS === "web" && (
                <Text style={styles.accessibilityNote}>
                  Web bildirimleri bu prototipte desteklenmiyor.
                </Text>
              )}
            </View>

            <Text style={styles.footer}>
              Program ilerlemesi cihazında saklanır. Hesap eşitlemesi henüz
              etkin değildir. Kaçırılan günler ilerlemeyi sıfırlamaz.
            </Text>
          </>
        )}
      </ScrollView>

      <Modal
        animationType={Platform.OS==="web"?"none":"slide"}
        visible={!!selectedDay && !sessionOpen && !previewMovement}
        onRequestClose={() => setSelectedDayNumber(null)}
      >
        {selectedDay && (
          <AppScreen style={styles.modalSafe}>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setSelectedDayNumber(null)}
                style={styles.backButton}
              >
                <Text style={styles.backText}>‹ Programa dön</Text>
              </Pressable>
              <Text style={styles.sectionEyebrow}>
                {selectedDay.phase.toLocaleUpperCase("tr-TR")} ·{" "}
                {selectedDay.day}. GÜN
              </Text>
              <Text style={styles.modalTitle}>{selectedDay.title}</Text>
              <Text style={[styles.todayMotivation,{color:"#D2E9E1"}]}>{selectedDay.motivation}</Text>
              <View style={styles.detailMeta}>
                <Text style={styles.metaChip}>
                  ◷ Yaklaşık {selectedDay.durationMinutes} dk
                </Text>
                <Text style={styles.metaChip}>◇ {selectedDay.difficulty}</Text>
                {selectedDay.recovery && (
                  <Text style={styles.metaChip}>↻ Toparlanma günü</Text>
                )}
              </View>
              <View style={styles.safetyCard}>
                <Text style={styles.safetyTitle}>Günün odağı: {selectedDay.focus}</Text>
                <Text style={styles.safetyText}>
                  {MEDICAL_NOTICE}
                </Text>
              </View>
              <Text style={styles.sectionTitle}>Isınma</Text>
              {selectedDay.warmup.map((movement, index) => (
                <MovementCard
                  key={`warmup-${movement.name}-${index}`}
                  movement={movement}
                  onPreview={setPreviewMovement}
                />
              ))}
              <Text style={styles.sectionTitle}>Ana hareketler</Text>
              {selectedDay.exercises.map((movement, index) => (
                <MovementCard
                  key={`exercise-${movement.name}-${index}`}
                  movement={movement}
                  onPreview={setPreviewMovement}
                />
              ))}
              <Text style={styles.sectionTitle}>Soğuma</Text>
              {selectedDay.cooldown.map((movement, index) => (
                <MovementCard
                  key={`cooldown-${movement.name}-${index}`}
                  movement={movement}
                  onPreview={setPreviewMovement}
                />
              ))}
              <View style={styles.modalButtons}>
                <Button
                  label={
                    progress.completedDays.includes(selectedDay.day)
                      ? "Bu gün tamamlandı"
                      : "Egzersizi başlat"
                  }
                  onPress={askBeforeExercise}
                  disabled={
                    progress.completedDays.includes(selectedDay.day) ||
                    loadState !== "ready"
                  }
                />
                <Button
                  label="Dinlen / daha sonra"
                  onPress={() => setSelectedDayNumber(null)}
                  secondary
                />
              </View>
            </ScrollView>
          </AppScreen>
        )}
      </Modal>

      <Modal
        animationType={Platform.OS==="web"?"none":"slide"}
        visible={sessionOpen && !previewMovement}
        onRequestClose={() => {
          setRunning(false);
          setSessionOpen(false);
        }}
      >
        <AppScreen style={styles.modalSafe}>
          {sessionFinished ? (
            <View style={styles.sessionPage}>
              <Text style={styles.completionEmoji}>✓</Text>
              <Text style={styles.modalTitle}>Hareket akışı tamamlandı</Text>
              <Text style={[styles.bodyText,{color:"#D2E9E1"}]}>
                İyi iş. İstersen günü tamamlandı olarak kaydet veya bugün için
                burada dur.
              </Text>
              <Button label="Egzersizi tamamla" onPress={finishDay} />
              <Button
                label="Şimdi bitir"
                onPress={() => setSessionOpen(false)}
                secondary
              />
            </View>
          ) : activeStep ? (
            <ScrollView contentContainerStyle={styles.sessionPage}>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setRunning(false);
                  setSessionOpen(false);
                }}
                style={styles.backButton}
              >
                <Text style={styles.backText}>‹ Oturumu kapat</Text>
              </Pressable>
              <Text style={styles.sectionEyebrow}>
                {selectedDay?.day}. GÜN · HAREKET {sessionIndex + 1}/
                {sessionSteps.length}
              </Text>
              <Text style={styles.modalTitle}>
                {activeStep.isRest ? "Dinlen ve nefesini düzenle" : activeStep.movement.name}
              </Text>
              <View style={styles.sessionProgressTrack}><View style={[styles.sessionProgressFill,{width:`${Math.round(100*sessionIndex/Math.max(1,sessionSteps.length))}%`}]}/></View>
              <View style={styles.sessionProgressLabels}><Text style={styles.sessionProgressLabel}>Antrenman ilerlemesi</Text><Text style={styles.sessionProgressLabel}>{Math.round(100*sessionIndex/Math.max(1,sessionSteps.length))}%</Text></View>
              <View style={styles.timerCard}>
                <View style={styles.timerIllustration}>
                  <Text style={styles.timerIllustrationIcon}>
                    {activeStep.isRest ? "☁" : activeStep.movement.icon}
                  </Text>
                  <Text style={styles.timerIllustrationText}>
                    {activeStep.isRest
                      ? "Rahatla"
                        : `${activeStep.setNumber}/${activeStep.totalSets}. set · ${activeStep.movement.target}`}
                  </Text>
                </View>
                <Text
                  accessibilityLiveRegion="polite"
                  style={styles.timerText}
                >
                  {formatClock(remainingSeconds)}
                </Text>
                <Text style={styles.bodyText}>
                  {activeStep.isRest
                    ? "Dinlenme süresini ihtiyacına göre uzatabilirsin."
                    : activeStep.movement.form}
                </Text>
                {!activeStep.isRest && (
                  <Text style={styles.alternativeText}>
                    Daha hafif seçenek: {activeStep.movement.alternative}
                  </Text>
                )}
              </View>
              {!activeStep.isRest && <Pressable accessibilityRole="button" onPress={()=>{setRunning(false);setPreviewMovement(activeStep.movement);}} style={styles.sessionMuscleButton}><Text style={styles.sessionMuscleButtonText}>◎  Hareketin kas haritasını aç</Text><Text style={styles.sessionMuscleButtonText}>↗</Text></Pressable>}
              <View style={styles.timerButtons}>
                <Button
                  label={running ? "Duraklat" : "Başlat / devam et"}
                  onPress={() => setRunning((value) => !value)}
                />
                <Button
                  label="Sayacı sıfırla"
                  onPress={() => {
                    setRunning(false);
                    setRemainingSeconds(activeStep.seconds);
                  }}
                  secondary
                />
                <Button
                  label="Hareketi geç"
                  onPress={() => {
                    setRunning(false);
                    const nextIndex = sessionIndex + 1;
                    setRemainingSeconds(sessionSteps[nextIndex]?.seconds || 0);
                    setSessionIndex(nextIndex);
                  }}
                  secondary
                />
              </View>
              <Text style={[styles.accessibilityNote,{color:"#D2E9E1"}]}>
                Kas grubu analizi isteğe bağlıdır; sayaç ve metin
                açıklamaları görselden bağımsızdır. Sayaç tahmini uygulama
                süresidir; tekrar sayısında kendi temponda ilerle.
              </Text>
              <Text style={[styles.progressText,{color:"#D2E9E1"}]}>
                Tamamlanan sayaç adımı: {finishedSteps.length}
              </Text>
            </ScrollView>
          ) : (
            <View style={styles.sessionPage}>
              <ActivityIndicator color="#24665E" />
            </View>
          )}
        </AppScreen>
      </Modal>

      <Modal
        animationType={Platform.OS==="web"?"none":"slide"}
        visible={previewMovement !== null}
        onRequestClose={() => setPreviewMovement(null)}
      >
        <AppScreen style={styles.avatarModalSafe}>
          <View style={styles.avatarModalContent}>
            <View style={styles.avatarModalHeader}>
              <View style={styles.flex}>
                <Text style={styles.avatarModalEyebrow}>
                  KAS GRUBU ANALİZİ
                </Text>
                <Text style={styles.avatarModalTitle}>
                  {previewMovement?.name}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Kas grubu analizini kapat"
                onPress={() => setPreviewMovement(null)}
                style={styles.avatarCloseButton}
              >
                <Text style={styles.avatarCloseText}>Kapat</Text>
              </Pressable>
            </View>
            <ScrollView style={{flex:1}} contentContainerStyle={[styles.anatomyWorkspace,width>=960&&styles.anatomyWorkspaceDesktop]}>
              <View style={[styles.anatomyCanvas,width<960&&{flexGrow:0,flexShrink:0,flexBasis:"auto"}]}>
                <View style={styles.anatomyToolbar}>
                  <Pressable accessibilityRole="button" accessibilityState={{selected:anatomyMode==="atlas"}} onPress={()=>setAnatomyMode("atlas")} style={[styles.anatomyTool,anatomyMode==="atlas"&&styles.anatomyToolActive]}><Text style={[styles.anatomyToolText,anatomyMode==="atlas"&&styles.anatomyToolTextActive]}>Atlas</Text></Pressable>
                  <Pressable accessibilityRole="button" accessibilityState={{selected:anatomyMode==="model"}} onPress={()=>{setAnatomyMode("model");setAnatomyZoom(v=>clampModelZoom("model",v));}} style={[styles.anatomyTool,anatomyMode==="model"&&styles.anatomyToolActive]}><Text style={[styles.anatomyToolText,anatomyMode==="model"&&styles.anatomyToolTextActive]}>3B Model</Text></Pressable>
                  {anatomyMode==="atlas"&&<><Pressable accessibilityRole="button" accessibilityState={{selected:anatomyView==="front"}} onPress={()=>setAnatomyView("front")} style={[styles.anatomyTool,anatomyView==="front"&&styles.anatomyToolActive]}><Text style={[styles.anatomyToolText,anatomyView==="front"&&styles.anatomyToolTextActive]}>Ön</Text></Pressable>
                  <Pressable accessibilityRole="button" accessibilityState={{selected:anatomyView==="back"}} onPress={()=>setAnatomyView("back")} style={[styles.anatomyTool,anatomyView==="back"&&styles.anatomyToolActive]}><Text style={[styles.anatomyToolText,anatomyView==="back"&&styles.anatomyToolTextActive]}>Arka</Text></Pressable></>}
                  <Pressable accessibilityRole="button" accessibilityLabel="Uzaklaştır" disabled={anatomyZoom<=1} accessibilityState={{disabled:anatomyZoom<=1}} onPress={()=>setAnatomyZoom(v=>clampModelZoom(anatomyMode,Math.round((v-.25)*100)/100))} style={[styles.anatomyTool,anatomyZoom<=1&&{opacity:.45}]}><Text style={styles.anatomyToolText}>−</Text></Pressable>
                  <Text style={styles.anatomyZoomText}>%{Math.round(anatomyZoom*100)}</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel="Yakınlaştır" disabled={anatomyZoom>=maxModelZoom(anatomyMode)} accessibilityState={{disabled:anatomyZoom>=maxModelZoom(anatomyMode)}} onPress={()=>setAnatomyZoom(v=>clampModelZoom(anatomyMode,Math.round((v+.25)*100)/100))} style={[styles.anatomyTool,anatomyZoom>=maxModelZoom(anatomyMode)&&{opacity:.45}]}><Text style={styles.anatomyToolText}>+</Text></Pressable>
                </View>
                {previewMovement && (anatomyMode==="atlas"?<ExerciseAvatar key={previewMovement.name} movementName={previewMovement.name} view={anatomyView} zoom={anatomyZoom}/>:<ExerciseModel3D key={previewMovement.name} movementName={previewMovement.name} zoom={anatomyZoom} tall={width>=960}/>)}
              </View>
              <View style={[styles.anatomyInstructions,{padding:18},width<960&&{flexGrow:0,flexShrink:0,flexBasis:"auto"}]}>
                <Text style={styles.anatomySideEyebrow}>HAREKET REHBERİ</Text>
                <Text style={styles.anatomySideTitle}>{previewMovement?.name}</Text>
                {previewMovement && <>
                  <Text style={styles.anatomySideSection}>Nasıl yapılır?</Text>
                  <Text style={styles.anatomySideBody}>{previewMovement.form}</Text>
                  <Text style={styles.anatomySideSection}>Daha hafif seçenek</Text>
                  <Text style={styles.anatomySideBody}>{previewMovement.alternative}</Text>
                  <Text style={styles.anatomySideSection}>Adım adım uygulama</Text>
                  {(getExerciseGuide(previewMovement.name)?.steps ?? [previewMovement.form]).map((step: string, index: number) => (
                    <View key={`${previewMovement.name}-${index}`} style={styles.anatomyStepRow}>
                      <View style={styles.anatomyStepNumber}><Text style={styles.anatomyStepNumberText}>{index + 1}</Text></View>
                      <Text style={styles.anatomyStepText}>{step}</Text>
                    </View>
                  ))}
                </>}
                <Text style={styles.anatomySideWarning}>Kas vurguları yaklaşık eğitim gösterimidir. Ağrı, baş dönmesi, göğüs ağrısı veya ciddi nefes darlığında dur.</Text>
              </View>
            </ScrollView>
            <Text style={styles.avatarModalNote}>
              Renkli vurgular bu harekette çalışması beklenen kas gruplarını
              şematik olarak gösterir; tıbbi değerlendirme veya kişiye özel
              egzersiz talimatı değildir.
            </Text>
          </View>
        </AppScreen>
      </Modal>

      <Modal
        animationType="fade"
        transparent
        visible={milestone !== null}
        onRequestClose={() => setMilestone(null)}
      >
        <View style={styles.milestoneBackdrop}>
          <View style={styles.milestoneCard}>
            <Text style={styles.completionEmoji}>🏅</Text>
            <Text style={styles.completionTitle}>
              {milestone === 60
                ? "Tebrikler! 60 Günlük Yolculuğunu Tamamladın!"
                : `${milestone}. gün başarısı!`}
            </Text>
            <Text style={styles.bodyText}>
              {milestone === 60
                ? `${summary.totalMinutes} dakika planlı hareket ve ${summary.completedExercises} tamamlanan günlük egzersiz planı.`
                : "Her gün aynı olmak zorunda değil. İlerlemen kaydedildi ve kaçırılan günlerde sıfırlanmayacak."}
            </Text>
            <Button label="Devam et" onPress={() => setMilestone(null)} />
          </View>
        </View>
      </Modal>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  phaseProgressRow:{flexDirection:"row",justifyContent:"space-between",marginTop:12},
  phaseProgressText:{color:"#475569",fontSize:12,fontWeight:"700"},
  phaseProgressTrack:{height:7,backgroundColor:"#E2E8F0",borderRadius:8,overflow:"hidden",marginTop:7,marginBottom:12},
  phaseProgressFill:{height:7,borderRadius:8},
  anatomyWorkspace:{flexGrow:1,gap:12,minHeight:0},
  anatomyStepRow:{flexDirection:"row",alignItems:"flex-start",gap:12,backgroundColor:"#DCEAE4",borderRadius:14,padding:13,marginBottom:9},
  anatomyStepNumber:{width:28,height:28,borderRadius:14,backgroundColor:"#12383D",alignItems:"center",justifyContent:"center"},
  anatomyStepNumberText:{color:"#FFFFFF",fontSize:13,fontWeight:"900"},
  anatomyStepText:{flex:1,color:"#294B47",fontSize:13,lineHeight:21},
  anatomyWorkspaceDesktop:{flexDirection:"row"},
  anatomyCanvas:{flex:1,minWidth:0,backgroundColor:"#EAE5DA",borderRadius:20,overflow:"hidden"},
  anatomyToolbar:{flexDirection:"row",justifyContent:"center",alignItems:"center",gap:7,padding:12,flexWrap:"wrap"},
  anatomyTool:{minHeight:44,justifyContent:"center",paddingHorizontal:14,paddingVertical:10,borderRadius:11,backgroundColor:"#F6FBF7"},
  anatomyToolActive:{backgroundColor:"#12383D"},
  anatomyToolText:{color:"#134E4A",fontWeight:"900"},
  anatomyToolTextActive:{color:"#FFFFFF"},
  anatomyZoomText:{fontSize:12,color:"#134E4A",fontWeight:"800"},
  anatomyInstructions:{flex:1,minWidth:0,backgroundColor:"#F6FBF7",borderRadius:20},
  anatomySideEyebrow:{color:"#12383D",fontSize:11,fontWeight:"900",letterSpacing:1},
  anatomySideTitle:{color:"#123F46",fontSize:22,fontWeight:"900",marginTop:8},
  anatomySideSection:{color:"#134E4A",fontSize:16,fontWeight:"900",marginTop:20,marginBottom:8},
  anatomySideBody:{color:"#475569",fontSize:14,lineHeight:23},
  anatomySideWarning:{color:"#92400E",fontSize:12,lineHeight:19,marginTop:20},
  sessionProgressTrack:{height:10,backgroundColor:"#DDEAE7",borderRadius:10,overflow:"hidden",marginTop:6},
  sessionProgressFill:{height:10,backgroundColor:"#0D9488",borderRadius:10},
  sessionProgressLabels:{flexDirection:"row",justifyContent:"space-between",marginTop:3,marginBottom:6},
  sessionProgressLabel:{fontSize:11,color:"#D2E9E1",fontWeight:"800"},
  sessionMuscleButton:{backgroundColor:"#DDF5EE",borderRadius:15,padding:16,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
  sessionMuscleButtonText:{color:"#115E59",fontSize:14,fontWeight:"900"},
  compactActions:{flexDirection:"row",flexWrap:"wrap",gap:10,marginTop:15},
  compactPrimary:{backgroundColor:"#12383D",paddingVertical:13,paddingHorizontal:16,borderRadius:14,flexGrow:1,alignItems:"center"},
  compactPrimaryText:{color:"#FFFFFF",fontSize:12,fontWeight:"900"},
  compactSecondary:{backgroundColor:"#CFE3D8",paddingVertical:13,paddingHorizontal:16,borderRadius:14,alignItems:"center"},
  compactSecondaryText:{color:"#12383D",fontSize:12,fontWeight:"900"},
  motionHero:{width:"100%",backgroundColor:"#12383D",borderRadius:20,padding:18,flexDirection:"row",alignItems:"center",gap:10},
  motionHeroCopy:{flex:1},
  motionEyebrow:{color:"#7DE4D3",fontSize:10,fontWeight:"900",letterSpacing:1},
  motionTitle:{color:"#FFFFFF",fontSize:19,fontWeight:"900",marginTop:8},
  motionCaption:{color:"#C1E7E2",fontSize:12,lineHeight:18,marginTop:6},
  motionAction:{backgroundColor:"#BAE4CC",borderRadius:12,paddingHorizontal:14,paddingVertical:11,alignSelf:"flex-start",marginTop:14},
  motionActionText:{color:"#083344",fontSize:12,fontWeight:"900"},
  motionFigure:{width:90,height:128,borderRadius:18,backgroundColor:"#1B4B52",alignItems:"center",justifyContent:"center"},
  motionFigureText:{color:"#BAE4CC",fontSize:64,fontWeight:"300"},
  motionFigureSub:{color:"#CFFAF2",fontSize:13,fontWeight:"900"},
  heroProgressTrack:{height:10,backgroundColor:"rgba(255,255,255,0.2)",borderRadius:9,overflow:"hidden",marginTop:17},
  heroProgressFill:{height:10,backgroundColor:"#BAE4CC",borderRadius:9},
  heroMilestones:{flexDirection:"row",justifyContent:"space-between",marginTop:8},
  heroMilestone:{color:"#F1E4D2",fontSize:11,fontWeight:"800"},
  heroStart:{backgroundColor:"#BAE4CC",paddingVertical:13,paddingHorizontal:16,borderRadius:13,alignSelf:"flex-start",marginTop:17},
  heroStartText:{color:"#083344",fontWeight:"900",fontSize:13},
  journeyCard:{backgroundColor:"#12383D",borderRadius:24,padding:22,marginBottom:18},
  journeyEyebrow:{color:"#BAE4CC",fontSize:12,fontWeight:"800",letterSpacing:1.5},
  journeyTitle:{color:"#FFFFFF",fontSize:24,fontWeight:"900",marginTop:8,marginBottom:18},
  journeyTrack:{height:14,backgroundColor:"#31535B",borderRadius:12,overflow:"hidden"},
  journeyFill:{height:14,backgroundColor:"#BAE4CC",borderRadius:12},
  journeyMilestones:{flexDirection:"row",justifyContent:"space-between",marginTop:10},
  journeyMilestone:{color:"#CDECE8",fontSize:11},
  journeyAction:{backgroundColor:"#BAE4CC",padding:14,borderRadius:14,alignItems:"center",marginTop:20},
  journeyActionText:{color:"#083344",fontSize:15,fontWeight:"800"},
  phaseFilters:{gap:8,paddingVertical:12},
  phaseFilter:{paddingHorizontal:15,paddingVertical:10,borderRadius:20,backgroundColor:"#E5F0EA"},
  phaseFilterActive:{backgroundColor:"#12383D"},
  phaseFilterText:{color:"#28516A",fontWeight:"700"},
  phaseFilterTextActive:{color:"#FFFFFF"},
  completedToggle:{paddingVertical:10,alignSelf:"flex-start"},
  safe: { flex: 1, backgroundColor:"#12383D" },
  page: {
    width: "100%",
    maxWidth: 820,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 42,
  },
  pageDesktop: { maxWidth: 1300, paddingHorizontal: 42 },
  topbar: { marginBottom: 22 },
  backButton: {
    alignSelf: "flex-start",
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#CFE3D8",
    marginBottom: 18,
  },
  backText: { color: "#24665E", fontSize: 13, fontWeight: "800" },
  eyebrow: {
    color:"#D2E9E1",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.8,
    marginBottom: 9,
  },
  title: {
    color:"#F5FFFC",
    fontSize: 29,
    lineHeight: 36,
    fontWeight: "700",
    letterSpacing: -1.5,
  },
  titleAccent: { color: "#24665E" },
  subtitle: {
    color:"#D2E9E1",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
    maxWidth: 620,
  },
  safetyCard: {
    backgroundColor: "#F9EDDF",
    borderColor: "#E4CFB5",
    borderWidth: 1,
    padding: 17,
    borderRadius: 22,
    marginBottom: 18,
  },
  safetyTitle: { color: "#754B16", fontSize: 14, fontWeight: "900" },
  safetyText: {
    color: "#795E38",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 7,
  },
  stateCard: {
    backgroundColor:"#E8F2EE",
    padding: 22,
    borderRadius: 20,
    alignItems: "center",
    gap: 12,
  },
  errorText: { color: "#A23D3D", fontSize: 13, textAlign: "center" },
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    backgroundColor: "#12383D",
    borderRadius: 22,
    padding: 23,
    marginBottom: 15,
    overflow: "hidden",
  },
  heroDesktop: { padding: 30, gap: 28 },
  progressRing: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 7,
    borderColor: "#BAE4CC",
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  progressNumber: { color: "#FFFFFF", fontSize: 25, fontWeight: "900" },
  progressCaption: { color: "#D8F3ED", fontSize: 10, fontWeight: "800" },
  heroCopy: { flex: 1 },
  heroEyebrow: {
    color: "#D2EBE0",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "700",
    marginTop: 6,
  },
  heroText: { color: "#DCF3EE", fontSize: 12, marginTop: 7, lineHeight: 18 },
  statsGrid: { flexDirection: "row", gap: 10, marginBottom: 26 },
  statCard: {
    flex: 1,
    minHeight: 105,
    borderRadius: 22,
    backgroundColor:"#E8F2EE",
    padding: 14,
    borderWidth: 1,
    borderColor: "#EAF0EE",
  },
  statIcon: { color: "#0C9B89", fontSize: 17, fontWeight: "900" },
  statValue: { color: "#12383D", fontSize: 24, fontWeight: "700", marginTop: 6 },
  statLabel: { color: "#526E66", fontSize: 10, marginTop: 3 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 12,
    marginBottom: 12,
  },
  sectionEyebrow: {
    color:"#D2E9E1",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.4,
    marginBottom: 5,
  },
  sectionTitle: {
    color:"#F5FFFC",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },
  todayCard: {
    backgroundColor:"#E8F2EE",
    padding: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E8EFEC",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 14,
    marginBottom: 23,
  },
  todayNumber: {
    width: 60,
    height: 68,
    borderRadius: 15,
    backgroundColor: "#EAF6F2",
    alignItems: "center",
    justifyContent: "center",
  },
  todayNumberText: { color: "#24665E", fontSize: 24, fontWeight: "900" },
  todayNumberCaption: {
    color: "#71928B",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
  },
  flex: { flex: 1 },
  phaseLabel: { color: "#24665E", fontSize: 10, fontWeight: "800" },
  todayTitle: { color: "#12383D", fontSize: 15, fontWeight: "900", marginTop: 4 },
  bodyText: { color: "#56635D", fontSize: 14, lineHeight: 22, marginTop: 5 },
  todayMotivation: {
    color: "#4F6F69",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  button: {
    minHeight: 42,
    borderRadius: 13,
    backgroundColor: "#1B5C56",
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  buttonSecondary: { backgroundColor: "#EAF3F0" },
  buttonDisabled: { opacity: 0.48 },
  buttonPressed: { opacity: 0.82 },
  buttonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900" },
  buttonTextSecondary: { color: "#24665E" },
  completionCard: {
    backgroundColor: "#F6FBF7",
    borderRadius: 22,
    padding: 23,
    alignItems: "center",
    gap: 12,
    marginBottom: 22,
  },
  completionEmoji: { fontSize: 42 },
  completionTitle: {
    color: "#1D3D39",
    fontSize: 20,
    fontWeight: "900",
    textAlign: "center",
  },
  certificate: {
    width: "100%",
    borderRadius: 17,
    borderWidth: 2,
    borderColor: "#D8B45D",
    backgroundColor: "#FFFCF1",
    padding: 18,
    alignItems: "center",
    marginVertical: 5,
  },
  certificateLabel: {
    color: "#977526",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 2,
  },
  certificateText: {
    color: "#513F19",
    textAlign: "center",
    fontSize: 17,
    fontWeight: "800",
    marginTop: 10,
  },
  certificateSmall: {
    color: "#87774E",
    fontSize: 10,
    textAlign: "center",
    marginTop: 9,
  },
  feedback: {
    color:"#D2E9E1",
    fontSize: 12,
    lineHeight: 18,
    marginVertical: 10,
  },
  weekCard: {
    backgroundColor:"#E8F2EE",
    padding: 16,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#E8EFEC",
    marginBottom: 22,
  },
  weekBars: {
    height: 130,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
  },
  weekBarColumn: { flex: 1, alignItems: "center", height: "100%" },
  weekBarTrack: {
    flex: 1,
    justifyContent: "flex-end",
    width: 23,
    alignItems: "center",
  },
  weekBar: {
    width: 14,
    borderRadius: 8,
    backgroundColor: "#DCE8E4",
    minHeight: 4,
  },
  weekBarActive: { backgroundColor: "#0D9B87" },
  weekLabel: {
    color: "#738983",
    fontSize: 9,
    marginTop: 7,
    textTransform: "capitalize",
  },
  weekMinutes: { color: "#0B8079", fontSize: 9, fontWeight: "800", marginTop: 2 },
  badgesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 24 },
  badgeCard: {
    flexGrow: 1,
    flexBasis: 105,
    backgroundColor:"#E8F2EE",
    borderRadius: 15,
    padding: 12,
    alignItems: "center",
  },
  badgeLocked: { backgroundColor: "#EEF1F0", opacity: 0.72 },
  badgeIcon: { color: "#D09B3B", fontSize: 20, fontWeight: "900" },
  badgeTitle: { color: "#294A45", fontSize: 11, fontWeight: "900", marginTop: 5 },
  badgeCaption: { color: "#7A918B", fontSize: 9, marginTop: 3 },
  phaseCard: {
    backgroundColor: "#F6FBF7",
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: "#E8EFEC",
    marginBottom: 11,
  },
  phaseHeading: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 13 },
  phaseDot: { width: 12, height: 32, borderRadius: 6 },
  phaseTitle: { color: "#12383D", fontSize: 13, fontWeight: "900" },
  phaseDates: { color: "#879995", fontSize: 10, marginTop: 3 },
  daysGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  dayCell: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#F2F6F5",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  dayCellComplete: { backgroundColor: "#DDF5EC" },
  dayCellNext: { borderColor: "#0D9B87", borderWidth: 2 },
  dayCellNumber: { color: "#627A74", fontSize: 12, fontWeight: "800" },
  dayCellNumberComplete: { color: "#24665E" },
  reminderCard: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F6FBF7",
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E8EFEC",
    marginTop: 14,
  },
  reminderTitle: { color: "#12383D", fontSize: 14, fontWeight: "900" },
  timeInput: {
    height: 42,
    width: 78,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D7E4E0",
    color: "#12383D",
    textAlign: "center",
    fontWeight: "800",
    paddingHorizontal: 8,
  },
  footer: {
    color:"#D2E9E1",
    fontSize: 10,
    lineHeight: 16,
    textAlign: "center",
    marginTop: 22,
  },
  modalSafe: { flex: 1, backgroundColor:"#12383D" },
  modalContent: {
    padding: 20,
    paddingBottom: 40,
    width: "100%",
    maxWidth: 1150,
    alignSelf: "center",
  },
  avatarModalSafe: { flex: 1, backgroundColor:"#12383D" },
  avatarModalContent: {
    flex: 1,
    width: "100%",
    maxWidth: 1350,
    alignSelf: "center",
    justifyContent: "center",
    padding: 20,
  },
  avatarModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
  },
  avatarModalEyebrow: {
    color:"#D2E9E1",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  avatarModalTitle: {
    color:"#F5FFFC",
    fontSize: 22,
    fontWeight: "900",
    marginTop: 4,
  },
  avatarCloseButton: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 12,
    backgroundColor: "#E3EFEA",
  },
  avatarCloseText: { color: "#31574D", fontSize: 12, fontWeight: "900" },
  avatarModalNote: {
    color:"#D2E9E1",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 14,
    textAlign: "center",
  },
  modalTitle: {
    color:"#F5FFFC",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 7,
  },
  detailMeta: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginVertical: 14 },
  metaChip: {
    color: "#24665E",
    backgroundColor: "#CFE3D8",
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
    fontSize: 10,
    fontWeight: "800",
    overflow: "hidden",
  },
  movementCard: {
    backgroundColor:"#E8F2EE",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#B8D1C5",
    padding: 15,
    marginVertical: 7,
  },
  movementHeading: { flexDirection: "row", alignItems: "center", gap: 11 },
  movementIcon: {
    width: 42,
    height: 42,
    backgroundColor: "#CFE3D8",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  movementIconText: { color: "#24665E", fontSize: 21, fontWeight: "900" },
  movementName: { color: "#12383D", fontSize: 17, fontWeight: "700" },
  movementDose: { color: "#24665E", fontSize: 13, fontWeight: "600", marginTop: 4 },
  guidePanel: {
    backgroundColor: "#DCEAE4",
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginTop: 13,
    flexDirection: "column",
    alignItems: "center",
    gap: 13,
  },
  avatarPreviewButton: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 13,
    borderRadius: 14,
    backgroundColor: "#F6FBF7",
    borderWidth: 1,
    borderColor: "#DCEBE5",
  },
  avatarPlayIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1B5C56",
  },
  avatarPlayText: { color: "#FFFFFF", fontSize: 13, fontWeight: "900" },
  avatarPreviewCopy: { flex: 1 },
  avatarPreviewTitle: {
    color: "#12383D",
    fontSize: 12,
    fontWeight: "900",
  },
  avatarPreviewSubtitle: {
    color: "#526E66",
    fontSize: 10,
    marginTop: 3,
  },
  avatarPreviewArrow: {
    color: "#24665E",
    fontSize: 25,
    fontWeight: "400",
  },
  alternativeText: {
    color: "#5A655E",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 8,
  },
  accessibilityNote: {
    color: "#626B64",
    fontSize: 10,
    lineHeight: 16,
    marginTop: 8,
  },
  modalButtons: { gap: 10, marginTop: 12 },
  sessionPage: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
    justifyContent: "center",
    width: "100%",
    maxWidth: 700,
    alignSelf: "center",
    gap: 12,
  },
  timerCard: {
    backgroundColor:"#E8F2EE",
    borderRadius: 24,
    padding: 22,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E6EFEB",
  },
  timerIllustration: {
    width: 180,
    height: 130,
    borderRadius: 24,
    backgroundColor: "#E6F4EF",
    alignItems: "center",
    justifyContent: "center",
  },
  timerIllustrationIcon: { color: "#24665E", fontSize: 56, fontWeight: "900" },
  timerIllustrationText: { color: "#5A655E", fontSize: 11, fontWeight: "800" },
  timerText: {
    color: "#193B38",
    fontSize: 54,
    fontWeight: "900",
    letterSpacing: 1,
    marginTop: 17,
    fontVariant: ["tabular-nums"],
  },
  timerButtons: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  progressText: { color: "#81918D", fontSize: 10, textAlign: "center" },
  milestoneBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15,35,33,0.48)",
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  milestoneCard: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: "#F6FBF7",
    borderRadius: 24,
    padding: 25,
    alignItems: "center",
    gap: 12,
  },
});
