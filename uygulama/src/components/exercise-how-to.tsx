import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from "react-native-svg";
import type { ExercisePlan } from "../data/activity-program.cjs";
import {
  getExerciseGuide,
  type ExercisePose,
} from "../data/exercise-guides.cjs";

type Pose = {
  arms: [
    [number, number, number, number],
    [number, number, number, number],
  ];
  legs: [
    [number, number, number, number],
    [number, number, number, number],
  ];
  lean?: number;
};

const POSES: Record<ExercisePose, Pose> = {
  standing: {
    arms: [
      [-15, 42, -17, 53],
      [15, 42, 17, 53],
    ],
    legs: [
      [-11, 70, -12, 91],
      [11, 70, 12, 91],
    ],
  },
  supportedStand: {
    arms: [
      [-15, 42, -17, 53],
      [15, 37, 29, 45],
    ],
    legs: [
      [-11, 70, -12, 91],
      [11, 70, 12, 91],
    ],
  },
  relaxed: {
    arms: [
      [-14, 42, -16, 51],
      [14, 42, 16, 51],
    ],
    legs: [
      [-11, 70, -12, 91],
      [11, 70, 12, 91],
    ],
  },
  seated: {
    arms: [
      [-15, 42, -17, 53],
      [15, 42, 17, 53],
    ],
    legs: [
      [-10, 70, 7, 72],
      [10, 70, 25, 72],
    ],
  },
  ankleCircle: {
    arms: [
      [-15, 42, -17, 53],
      [15, 42, 17, 53],
    ],
    legs: [
      [-10, 70, 7, 72],
      [10, 70, 25, 72],
    ],
  },
  shoulderRoll: {
    arms: [
      [-17, 37, -19, 48],
      [17, 37, 19, 48],
    ],
    legs: [
      [-11, 70, -12, 91],
      [11, 70, 12, 91],
    ],
  },
  march: {
    arms: [
      [-15, 42, -17, 53],
      [15, 37, 29, 45],
    ],
    legs: [
      [-11, 70, -12, 91],
      [13, 61, 25, 63],
    ],
  },
  sideStep: {
    arms: [
      [-15, 42, -17, 53],
      [15, 37, 29, 45],
    ],
    legs: [
      [-18, 70, -27, 91],
      [18, 70, 29, 91],
    ],
  },
  wallPushStart: {
    arms: [
      [-5, 42, -7, 53],
      [15, 44, 29, 34],
    ],
    legs: [
      [-12, 70, -23, 91],
      [12, 70, 25, 91],
    ],
    lean: 7,
  },
  wallPushEnd: {
    arms: [
      [-5, 42, -7, 53],
      [15, 30, 29, 30],
    ],
    legs: [
      [-12, 70, -23, 91],
      [12, 70, 25, 91],
    ],
    lean: 7,
  },
  tiptoe: {
    arms: [
      [-15, 42, -17, 53],
      [15, 37, 29, 45],
    ],
    legs: [
      [-11, 70, -12, 85],
      [11, 70, 12, 85],
    ],
  },
  kneeExtension: {
    arms: [
      [-15, 42, -17, 53],
      [15, 42, 17, 53],
    ],
    legs: [
      [-10, 70, 9, 72],
      [10, 70, 25, 72],
    ],
  },
  legSide: {
    arms: [
      [-15, 42, -17, 53],
      [15, 37, 29, 45],
    ],
    legs: [
      [-11, 70, -12, 91],
      [22, 68, 32, 75],
    ],
  },
  legBack: {
    arms: [
      [-15, 42, -17, 53],
      [15, 37, 29, 45],
    ],
    legs: [
      [-11, 70, -12, 91],
      [19, 70, 31, 83],
    ],
  },
  wallPlank: {
    arms: [
      [2, 27, 17, 22],
      [14, 27, 29, 22],
    ],
    legs: [
      [-12, 70, -27, 91],
      [12, 70, 27, 91],
    ],
    lean: 11,
  },
  hipHinge: {
    arms: [
      [-12, 41, -14, 52],
      [17, 40, 23, 48],
    ],
    legs: [
      [-11, 70, -12, 91],
      [11, 70, 12, 91],
    ],
    lean: 13,
  },
  seatedReach: {
    arms: [
      [-15, 36, -28, 36],
      [15, 36, 28, 36],
    ],
    legs: [
      [-10, 70, 7, 72],
      [10, 70, 25, 72],
    ],
  },
  weightShift: {
    arms: [
      [-15, 42, -17, 53],
      [15, 37, 29, 45],
    ],
    legs: [
      [-13, 70, -17, 91],
      [13, 70, 17, 91],
    ],
    lean: -7,
  },
  armsSide: {
    arms: [
      [-20, 32, -31, 31],
      [20, 32, 31, 31],
    ],
    legs: [
      [-11, 70, -12, 91],
      [11, 70, 12, 91],
    ],
  },
  walking: {
    arms: [
      [-15, 38, -22, 47],
      [15, 44, 21, 35],
    ],
    legs: [
      [-13, 69, -24, 89],
      [13, 70, 24, 91],
    ],
  },
  calfStretch: {
    arms: [
      [-15, 42, -17, 53],
      [15, 29, 29, 24],
    ],
    legs: [
      [-13, 69, -29, 91],
      [13, 70, 25, 91],
    ],
    lean: 8,
  },
  chestOpen: {
    arms: [
      [-19, 37, -31, 31],
      [19, 37, 31, 31],
    ],
    legs: [
      [-11, 70, -12, 91],
      [11, 70, 12, 91],
    ],
  },
};

function Person({
  center,
  poseName, endPose, progress = 0,
}: {
  center: number;
  poseName: ExercisePose;
  endPose?: ExercisePose;
  progress?: number;
}) {
  const start = POSES[poseName];
  const end = endPose ? POSES[endPose] : start;
  const blend=(a:number,b:number)=>a+(b-a)*progress;
  const blendLimb=(a:Pose["arms"],b:Pose["arms"]):Pose["arms"]=>a.map((limb,i)=>limb.map((n,j)=>blend(n,b[i][j]))) as Pose["arms"];
  const pose:Pose={arms:blendLimb(start.arms,end.arms),legs:blendLimb(start.legs,end.legs),lean:blend(start.lean??0,end.lean??0)};
  const lean = pose.lean ?? 0;
  const shoulderX = center + lean * 0.25;
  const hipX = center + lean;

  return (
    <>
      <Circle
        cx={center + lean * 0.25}
        cy="16"
        r="7"
        fill="#315C53"
      />
      <Path
        d={`M${shoulderX} 25 L${hipX} 55`}
        stroke="#315C53"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      {pose.arms.map(([elbowX, elbowY, handX, handY], index) => {
        const side = index === 0 ? -1 : 1;
        return (
          <Path
            key={`arm-${index}`}
            d={`M${shoulderX + side * 4} 30 L${center + elbowX} ${elbowY} L${center + handX} ${handY}`}
            stroke="#315C53"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        );
      })}
      {pose.legs.map(([kneeX, kneeY, footX, footY], index) => {
        const side = index === 0 ? -1 : 1;
        return (
          <Path
            key={`leg-${index}`}
            d={`M${hipX + side * 5} 55 L${center + kneeX} ${kneeY} L${center + footX} ${footY}`}
            stroke="#315C53"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        );
      })}
    </>
  );
}

function MotionCue({ diagram }: { diagram: string }) {
  const accent = "#D95054";
  const common = {
    stroke: accent,
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none",
  };

  switch (diagram) {
    case "breath":
      return (
        <>
          <Path d="M225 40 C230 34 239 34 244 40 M240 36 L244 40 L239 43" {...common} />
          <Path d="M245 48 C240 54 231 54 226 48 M231 52 L226 48 L231 45" {...common} />
        </>
      );
    case "ankleCircles":
      return <Path d="M252 70 C256 64 265 67 265 73 C265 78 258 80 255 76 M254 72 L252 70 L251 74" {...common} />;
    case "shoulderRoll":
      return <Path d="M219 33 C219 25 229 22 233 28 C236 32 233 37 229 38 M229 35 L229 38 L232 37" {...common} />;
    case "supportedMarch":
      return <Path d="M253 74 L261 64 M256 64 H261 V69" {...common} />;
    case "sideStep":
      return <Path d="M250 85 H268 M263 80 L268 85 L263 90" {...common} />;
    case "chairRise":
      return <Path d="M264 69 V49 M259 54 L264 49 L269 54" {...common} />;
    case "wallPush":
      return <Path d="M251 39 H271 M266 34 L271 39 L266 44" {...common} />;
    case "heelRaise":
      return (
        <>
          <Path d="M221 86 V77 M217 81 L221 77 L225 81" {...common} />
          <Path d="M252 86 V77 M248 81 L252 77 L256 81" {...common} />
        </>
      );
    case "seatedKneeExtend":
      return <Path d="M248 70 H267 M262 65 L267 70 L262 75" {...common} />;
    case "hipAbduction":
      return <Path d="M251 80 H269 M264 75 L269 80 L264 85" {...common} />;
    case "hipExtension":
      return <Path d="M221 81 H202 M207 76 L202 81 L207 86" {...common} />;
    case "wallPlank":
      return <Path d="M248 24 H269 M264 19 L269 24 L264 29" {...common} />;
    case "hipHinge":
      return <Path d="M225 49 C229 43 238 42 243 47 M239 43 L243 47 L238 49" {...common} />;
    case "seatedReach":
      return <Path d="M251 36 H270 M265 31 L270 36 L265 41" {...common} />;
    case "weightShift":
      return (
        <>
          <Path d="M220 51 H209 M214 47 L209 51 L214 55" {...common} />
          <Path d="M249 51 H260 M255 47 L260 51 L255 55" {...common} />
        </>
      );
    case "lateralRaise":
      return (
        <>
          <Path d="M203 34 L196 25 M196 31 V25 H202" {...common} />
          <Path d="M267 34 L274 25 M268 25 H274 V31" {...common} />
        </>
      );
    case "walk":
      return (
        <>
          <Path d="M210 85 L220 79 M215 78 L220 79 L219 84" {...common} />
          <Path d="M254 85 L264 79 M259 78 L264 79 L263 84" {...common} />
        </>
      );
    case "calfStretch":
      return <Circle cx="211" cy="79" r="8" stroke={accent} strokeWidth="2" fill="none" />;
    case "chestOpen":
      return (
        <>
          <Path d="M218 34 L207 29 M213 28 L207 29 L210 34" {...common} />
          <Path d="M252 34 L263 29 M257 28 L263 29 L260 34" {...common} />
        </>
      );
    case "coolDown":
      return (
        <>
          <Path d="M226 39 C229 36 232 42 235 39 C238 36 241 42 244 39" {...common} />
          <Path d="M226 47 C229 44 232 50 235 47 C238 44 241 50 244 47" {...common} />
        </>
      );
    default:
      return null;
  }
}

export function ExerciseHowTo({ movement }: { movement: ExercisePlan }) {
  const guide = getExerciseGuide(movement.name);
  const [playing,setPlaying] = useState(false);
  const [phase,setPhase] = useState(0);
  useEffect(()=>{
    if(!playing)return;
    const timer=setInterval(()=>setPhase(p=>(p+0.05)%2),65);
    return ()=>clearInterval(timer);
  },[playing]);
  const animationProgress=phase<=1?phase:2-phase;

  if (!guide) {
    return (
      <View style={styles.unavailable}>
        <Text style={styles.title}>Bu hareket için şema hazırlanıyor</Text>
        <Text style={styles.unavailableText}>{movement.form}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.title}>Hareketin yapılış şeması</Text>
        <Text style={styles.headingNote}>BAŞLANGIÇ → HAREKET</Text>
      </View>
      <Svg
        accessibilityLabel={`${movement.name} için başlangıç ve hareket şeması`}
        width="100%"
        height={116}
        viewBox="0 0 300 105"
      >
        <Rect x="1" y="1" width="298" height="103" rx="14" fill="#FFFFFF" />
        <Line
          x1="20"
          y1="94"
          x2="280"
          y2="94"
          stroke="#D8E5E0"
          strokeWidth="2"
        />
        {guide.support === "chair" && (
          <>
            <Path
              d="M37 58 V79 H61 M37 79 V93 M61 79 V93 M213 58 V79 H237 M213 79 V93 M237 79 V93"
              stroke="#9BB0AA"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
          </>
        )}
        {guide.support === "wall" && (
          <>
            <Line x1="95" y1="13" x2="95" y2="94" stroke="#9BB0AA" strokeWidth="3" />
            <Line x1="265" y1="13" x2="265" y2="94" stroke="#9BB0AA" strokeWidth="3" />
          </>
        )}
        {guide.support === "support" && (
          <>
            <Path d="M95 45 V93 M86 45 H100 M265 45 V93 M256 45 H270" stroke="#9BB0AA" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        )}
        <Person
          center={65}
          poseName={guide.startPose}
        />
        <Person
          center={235}
          poseName={guide.endPose}
        />
        <MotionCue diagram={guide.diagram} />
        <Path
          d="M126 51 H174 M167 44 L174 51 L167 58"
          stroke="#D95054"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <SvgText
          x="65"
          y="103"
          fill="#718782"
          fontSize="7"
          fontWeight="700"
          textAnchor="middle"
        >
          BAŞLANGIÇ
        </SvgText>
        <SvgText
          x="235"
          y="103"
          fill="#B63D45"
          fontSize="7"
          fontWeight="700"
          textAnchor="middle"
        >
          HAREKET
        </SvgText>
      </Svg>
      <Pressable accessibilityRole="button" onPress={()=>setPlaying(v=>!v)} style={styles.playButton}><Text style={styles.playText}>{playing?"Animasyonu duraklat":"Hareket animasyonunu oynat"}</Text><Text style={styles.playText}>{playing?"Ⅱ":"▶"}</Text></Pressable>
      {playing&&<View style={styles.animation}><Svg width="100%" height={154} viewBox="0 0 160 105" accessibilityLabel="Başlangıç ve hareket pozları arasında şematik animasyon">
        <Line x1="10" y1="94" x2="150" y2="94" stroke="#BADBD0" strokeWidth="2"/>
        {guide.support==="chair"&&<Path d="M45 58V79H70M45 79V93M70 79V93" stroke="#8BAEA1" strokeWidth="3" fill="none"/>}
        {guide.support==="wall"&&<Line x1="110" y1="13" x2="110" y2="94" stroke="#8BAEA1" strokeWidth="3"/>}
        {guide.support==="support"&&<Path d="M110 45V93M101 45H115" stroke="#8BAEA1" strokeWidth="3" fill="none"/>}
        <Person center={80} poseName={guide.startPose} endPose={guide.endPose} progress={animationProgress}/>
      </Svg><Text style={styles.headingNote}>Şematik gösterim · gerçek hareket hızı değildir</Text></View>}
      <View style={styles.steps}>
        {guide.steps.map((step, index) => (
          <View key={step} style={styles.step}>
            <Text style={styles.stepNumber}>{index + 1}</Text>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  playButton:{backgroundColor:"#174940",padding:11,borderRadius:11,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
  playText:{color:"white",fontSize:12,fontWeight:"800"},
  animation:{backgroundColor:"#EAF4EE",padding:7,borderRadius:12,alignItems:"center"},
  container: {
    width: "100%",
    gap: 8,
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  title: {
    color: "#23433F",
    fontSize: 12,
    fontWeight: "900",
  },
  headingNote: {
    color: "#82948E",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  steps: {
    gap: 7,
  },
  step: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  stepNumber: {
    width: 20,
    height: 20,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#DDEFE8",
    color: "#087E80",
    fontSize: 10,
    fontWeight: "900",
    lineHeight: 20,
    textAlign: "center",
  },
  stepText: {
    flex: 1,
    color: "#526A64",
    fontSize: 10,
    lineHeight: 16,
  },
  unavailable: {
    width: "100%",
    gap: 5,
  },
  unavailableText: {
    color: "#526A64",
    fontSize: 10,
    lineHeight: 16,
  },
});
