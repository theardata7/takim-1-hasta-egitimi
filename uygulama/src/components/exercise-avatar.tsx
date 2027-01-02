import { atlasViewport } from "../data/model-viewport.cjs";
import React, { useEffect, useState } from "react";
import { AppText as Text } from "./accessibility";
import {Animated, Easing, StyleSheet} from "react-native";
import {View} from "./indigo-primitives";
import Svg, { ClipPath, Defs, G, Image, Path, Rect } from "react-native-svg";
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
      "M202 151 C174 143 139 150 124 177 L126 222 Q151 238 184 218 L211 176 Z",
      "M278 151 C306 143 341 150 356 177 L354 222 Q329 238 296 218 L269 176 Z",
    ],
  },
  {
    id: "chest",
    name: "Göğüs (pektoral)",
    paths: [
      "M164 178 C178 156 207 151 235 168 L235 239 Q204 256 170 243 Z",
      "M245 168 C273 151 302 156 316 178 L310 243 Q276 256 245 239 Z",
    ],
  },
  {
    id: "biceps",
    name: "Ön kol (biseps)",
    paths: [
      "M132 215 Q151 203 165 222 L153 290 Q145 311 126 301 L114 266 Z",
      "M348 215 Q329 203 315 222 L327 290 Q335 311 354 301 L366 266 Z",
    ],
  },
  {
    id: "forearms",
    name: "Ön kol kasları",
    paths: [
      "M105 296 Q122 289 137 305 L112 382 Q101 406 82 398 L75 369 Z",
      "M375 296 Q358 289 343 305 L368 382 Q379 406 398 398 L405 369 Z",
    ],
  },
  {
    id: "core",
    name: "Karın ve gövde stabilizatörleri",
    paths: [
      "M205 269 Q222 263 237 270 L236 290 Q220 296 204 290 Z",
      "M244 270 Q260 263 277 269 L278 290 Q262 296 245 290 Z",
      "M204 296 Q220 291 236 296 L236 317 Q220 323 204 317 Z",
      "M245 296 Q262 291 278 296 L278 317 Q262 323 245 317 Z",
      "M204 323 Q220 318 236 324 L237 344 Q221 350 204 344 Z",
      "M245 324 Q262 318 278 323 L278 344 Q262 350 245 344 Z",
      "M207 350 Q221 345 237 351 L240 400 Q225 410 211 400 Z",
      "M245 351 Q261 345 275 350 L271 400 Q257 410 242 400 Z",
    ],
  },
  {
    id: "quadriceps",
    name: "Ön uyluk (kuadriseps)",
    paths: [
      "M164 424 Q182 416 202 422 L235 427 L232 475 Q226 520 207 565 Q190 557 178 529 L164 478 Z",
      "M245 427 L278 422 Q298 416 316 424 L316 478 Q302 533 273 565 Q254 548 248 507 Z",
    ],
  },
  {
    id: "shins",
    name: "Ön bacak (tibialis)",
    paths: [
      "M178 583 Q193 573 209 582 L220 620 L213 715 Q204 735 192 721 L181 669 Z",
      "M271 582 Q287 573 302 583 L299 669 L288 721 Q276 735 267 715 L260 620 Z",
    ],
  },
  {
    id: "trapezius",
    name: "Üst sırt (trapez)",
    paths: [
      "M719 124 Q758 143 800 124 L833 157 Q814 184 781 214 L759 229 L737 214 Q704 184 685 157 Z",
    ],
  },
  {
    id: "rearShoulders",
    name: "Arka omuz",
    paths: [
      "M706 157 Q676 145 650 166 L630 204 Q648 231 678 242 L704 211 Z",
      "M812 157 Q842 145 868 166 L888 204 Q870 231 840 242 L814 211 Z",
    ],
  },
  {
    id: "triceps",
    name: "Arka kol (triseps)",
    paths: [
      "M640 220 Q657 210 676 226 L670 293 Q663 319 645 326 L628 299 L628 258 Z",
      "M880 220 Q863 210 844 226 L850 293 Q857 319 875 326 L892 299 L892 258 Z",
    ],
  },
  {
    id: "lats",
    name: "Geniş sırt kasları",
    paths: [
      "M710 192 Q731 207 752 216 L750 331 Q738 355 706 361 L679 337 L665 278 Z",
      "M808 192 Q787 207 766 216 L768 331 Q780 355 812 361 L839 337 L853 278 Z",
    ],
  },
  {
    id: "backCore",
    name: "Bel ve gövde stabilizatörleri",
    paths: [
      "M741 224 Q750 216 755 226 L750 343 Q741 356 730 345 L735 267 Z",
      "M777 224 Q768 216 763 226 L768 343 Q777 356 788 345 L783 267 Z",
    ],
  },
  {
    id: "glutes",
    name: "Kalça (gluteal kaslar)",
    paths: [
      "M680 369 Q705 353 750 367 L756 420 Q744 450 716 457 L682 437 L667 402 Z",
      "M840 369 Q815 353 770 367 L764 420 Q776 450 804 457 L838 437 L853 402 Z",
    ],
  },
  {
    id: "hamstrings",
    name: "Arka uyluk (hamstring)",
    paths: [
      "M681 452 Q708 443 749 455 L747 520 Q739 552 720 579 L699 553 L680 498 Z",
      "M839 452 Q812 443 771 455 L773 520 Q781 552 800 579 L821 553 L840 498 Z",
    ],
  },
  {
    id: "calves",
    name: "Baldır (gastroknemius ve soleus)",
    paths: [
      "M690 584 Q711 564 741 581 L750 636 Q745 679 727 717 L707 703 L683 647 Z",
      "M830 584 Q809 564 779 581 L770 636 Q775 679 793 717 L813 703 L837 647 Z",
    ],
  },
];

const MUSCLE_ART = require("../../assets/images/muscles-front-back-neutral.png");

export function ExerciseAvatar({ movementName, view = "front", zoom = 1 }: { movementName: string; view?: "front" | "back"; zoom?: number }) {
  const { muscles, focus } = getExerciseMuscles(movementName);
  const activeMuscles = new Set(muscles);
  const { x, y, width: viewWidth, height: viewHeight, viewBox } = atlasViewport(view, zoom);
  const clipId = "atlas-" + React.useId().replace(/[^a-zA-Z0-9_-]/g,"");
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
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          style={{ overflow: "hidden" }}
        >
          <Defs><ClipPath id={clipId}><Rect x={x} y={y} width={viewWidth} height={viewHeight}/></ClipPath></Defs>
          <G clipPath={`url(#${clipId})`}>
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
          </G>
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
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 15,
    backgroundColor: "#F4F8F5",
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
    color: "#526D68",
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
    height: 570,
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
    color: "#526D68",
    fontSize: 10,
    lineHeight: 15,
    textAlign: "center",
    marginTop: 11,
  },
  attribution: {
    color: "#526D68",
    fontSize: 8,
    lineHeight: 12,
    textAlign: "center",
    marginTop: 5,
  },
});
