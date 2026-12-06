import React, { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, { Image, Path } from "react-native-svg";
import {
  getExerciseMuscles,
  type MuscleId,
} from "../data/exercise-muscles.cjs";

type MuscleRegion = {
  id: MuscleId;
  name: string;
  paths: string[];
};

const AnimatedPath = Animated.createAnimatedComponent(Path);

const MUSCLE_REGIONS: MuscleRegion[] = [
  {
    id: "shoulders",
    name: "Omuz (deltoid)",
    paths: [
      "M296 111 C265 104 233 126 222 162 L241 194 Q275 183 306 150 Z",
      "M264 111 C295 104 327 126 338 162 L319 194 Q285 183 254 150 Z",
    ],
  },
  {
    id: "chest",
    name: "Göğüs (pektoral)",
    paths: [
      "M238 145 C252 133 272 135 284 153 L282 207 Q260 216 242 197 Z",
      "M286 153 C298 135 318 133 332 145 L328 197 Q310 216 288 207 Z",
    ],
  },
  {
    id: "biceps",
    name: "Ön kol (biseps)",
    paths: [
      "M229 195 Q251 185 266 204 L256 267 Q244 284 224 264 L215 226 Z",
      "M321 195 Q299 185 284 204 L294 267 Q306 284 326 264 L335 226 Z",
    ],
  },
  {
    id: "forearms",
    name: "Ön kol kasları",
    paths: [
      "M211 281 Q232 270 246 288 L224 358 Q212 373 194 357 L192 326 Z",
      "M349 281 Q328 270 314 288 L336 358 Q348 373 366 357 L368 326 Z",
    ],
  },
  {
    id: "core",
    name: "Karın ve gövde stabilizatörleri",
    paths: [
      "M260 216 Q274 211 286 216 L285 278 Q273 284 260 278 Z",
      "M290 216 Q303 211 317 216 L317 278 Q304 284 291 278 Z",
      "M260 287 Q274 283 285 287 L284 335 Q273 339 260 335 Z",
      "M291 287 Q304 283 317 287 L317 335 Q304 339 292 335 Z",
    ],
  },
  {
    id: "quadriceps",
    name: "Ön uyluk (kuadriseps)",
    paths: [
      "M236 367 Q251 352 274 362 L272 455 Q266 485 250 492 L235 460 Z",
      "M286 362 Q309 352 324 367 L325 460 L310 492 Q294 485 288 455 Z",
    ],
  },
  {
    id: "shins",
    name: "Ön bacak (tibialis)",
    paths: [
      "M242 531 Q255 524 267 539 L263 620 Q260 643 248 636 L239 596 Z",
      "M293 539 Q305 524 318 531 L321 596 L312 636 Q300 643 297 620 Z",
    ],
  },
  {
    id: "trapezius",
    name: "Üst sırt (trapez)",
    paths: [
      "M700 118 Q758 95 817 118 L835 173 Q797 204 759 217 Q721 202 682 173 Z",
    ],
  },
  {
    id: "rearShoulders",
    name: "Arka omuz",
    paths: [
      "M681 117 Q650 109 637 145 L656 181 Q684 170 699 148 Z",
      "M837 117 Q868 109 881 145 L862 181 Q834 170 819 148 Z",
    ],
  },
  {
    id: "triceps",
    name: "Arka kol (triseps)",
    paths: [
      "M646 185 Q670 176 684 197 L672 264 Q660 282 641 263 L633 222 Z",
      "M872 185 Q848 176 834 197 L846 264 Q858 282 877 263 L885 222 Z",
    ],
  },
  {
    id: "lats",
    name: "Geniş sırt kasları",
    paths: [
      "M702 183 Q729 199 754 213 L748 302 Q727 321 700 301 L684 242 Z",
      "M816 183 Q789 199 764 213 L770 302 Q791 321 818 301 L834 242 Z",
    ],
  },
  {
    id: "backCore",
    name: "Bel ve gövde stabilizatörleri",
    paths: [
      "M750 211 Q759 204 757 235 L751 323 L735 344 L733 255 Z",
      "M768 211 Q759 204 761 235 L767 323 L783 344 L785 255 Z",
    ],
  },
  {
    id: "glutes",
    name: "Kalça (gluteal kaslar)",
    paths: [
      "M700 326 Q726 309 755 326 L756 375 Q732 394 704 376 Z",
      "M818 326 Q792 309 763 326 L762 375 Q786 394 814 376 Z",
    ],
  },
  {
    id: "hamstrings",
    name: "Arka uyluk (hamstring)",
    paths: [
      "M705 388 Q730 374 753 389 L748 469 Q738 496 714 491 L700 449 Z",
      "M813 389 Q788 374 765 388 L770 469 Q780 496 804 491 L818 449 Z",
    ],
  },
  {
    id: "calves",
    name: "Baldır (gastroknemius ve soleus)",
    paths: [
      "M707 528 Q730 510 750 532 L744 611 Q735 640 715 632 L700 588 Z",
      "M811 532 Q790 510 770 528 L777 588 L792 632 Q812 640 817 611 Z",
    ],
  },
];

const MUSCLE_ART = require("../../assets/images/muscles-front-back-neutral.png");

export function ExerciseAvatar({ movementName }: { movementName: string }) {
  const { muscles, focus } = getExerciseMuscles(movementName);
  const activeMuscles = new Set(muscles);
  const [pulse] = useState(() => new Animated.Value(0.9));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.28,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(pulse, {
          toValue: 0.96,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  const muscleNames = MUSCLE_REGIONS.filter((region) =>
    activeMuscles.has(region.id)
  ).map((region) => region.name);

  return (
    <View
      accessible
      accessibilityLabel={`${movementName}. Etkilenen kas grupları: ${muscleNames.join(", ")}`}
      style={styles.stage}
    >
      <View style={styles.heading}>
        <View>
          <Text style={styles.eyebrow}>KAS GRUBU ANALİZİ</Text>
          <Text style={styles.focus}>{focus}</Text>
        </View>
        <View style={styles.status}>
          <View style={styles.pulseDot} />
          <Text style={styles.statusText}>AKTİF BÖLGELER</Text>
        </View>
      </View>
      <View style={styles.diagram}>
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 960 837"
          preserveAspectRatio="xMidYMid meet"
        >
          <Image
            href={MUSCLE_ART}
            x="0"
            y="0"
            width="960"
            height="837"
            preserveAspectRatio="xMidYMid meet"
          />
          {MUSCLE_REGIONS.filter((region) => activeMuscles.has(region.id)).flatMap(
            (region) =>
              region.paths.map((path, index) => (
                <AnimatedPath
                  key={`${region.id}-${index}`}
                  d={path}
                  fill="#E32736"
                  fillOpacity={pulse}
                  stroke="#B01624"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
              ))
          )}
        </Svg>
      </View>
      <View style={styles.legend}>
        {muscleNames.map((name) => (
          <View key={name} style={styles.muscleChip}>
            <View style={styles.muscleDot} />
            <Text style={styles.muscleName}>{name}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.disclaimer}>
        Şematik eğitim gösterimidir; aktif bölgeler yaklaşık hedef kas gruplarını
        belirtir.
      </Text>
      <Text style={styles.attribution}>
        Anatomi görseli: OpenStax / Tomáš Kebert, CC BY-SA 4.0
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: "100%",
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 15,
    backgroundColor: "#F5F6F7",
    borderWidth: 1,
    borderColor: "#E0E4E7",
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  eyebrow: {
    color: "#7A8791",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  focus: {
    color: "#202D37",
    fontSize: 15,
    fontWeight: "800",
    marginTop: 4,
  },
  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 20,
    backgroundColor: "#FDEBED",
    paddingVertical: 7,
    paddingHorizontal: 9,
  },
  pulseDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#D93643",
  },
  statusText: {
    color: "#B22A34",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  diagram: {
    height: 300,
    width: "100%",
    marginTop: 4,
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    justifyContent: "center",
    marginTop: 4,
  },
  muscleChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E6E9EB",
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  muscleDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#D93643",
  },
  muscleName: {
    color: "#36434D",
    fontSize: 10,
    fontWeight: "700",
  },
  disclaimer: {
    color: "#7A8791",
    fontSize: 10,
    lineHeight: 15,
    textAlign: "center",
    marginTop: 11,
  },
  attribution: {
    color: "#8A949C",
    fontSize: 8,
    lineHeight: 12,
    textAlign: "center",
    marginTop: 5,
  },
});
