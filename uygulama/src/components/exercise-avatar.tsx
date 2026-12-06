import React, { useCallback, useEffect, useRef, useState } from "react";
import { GLView, type ExpoWebGLRenderingContext } from "expo-gl";
import * as THREE from "three";
import { Platform, StyleSheet, Text, View } from "react-native";

type MovementKind = "walk" | "sit" | "wall" | "arms" | "legs" | "heels" | "breath";

function getMovementKind(name: string): MovementKind {
  const movement = name.toLocaleLowerCase("tr-TR");
  if (/yürü|adımla|yana adım|ağırlık aktarma/.test(movement)) return "walk";
  if (/otur-kalk|sandalye/.test(movement)) return "sit";
  if (/duvar|plank|itiş/.test(movement)) return "wall";
  if (/topuk|baldır/.test(movement)) return "heels";
  if (/diz|bacak|ayak bileği/.test(movement)) return "legs";
  if (/omuz|kol|göğüs/.test(movement)) return "arms";
  return "breath";
}

function makeMaterial(color: number, roughness = 0.78) {
  return new THREE.MeshStandardMaterial({ color, roughness });
}

function makeCapsule(
  radius: number,
  length: number,
  material: THREE.Material
) {
  return new THREE.Mesh(
    new THREE.CapsuleGeometry(radius, length, 8, 20),
    material
  );
}

function makeJoint(radius: number, material: THREE.Material) {
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 16), material);
}

function createAvatar(scene: THREE.Scene) {
  const skin = makeMaterial(0xc7835f);
  const skinLight = makeMaterial(0xd79772);
  const shirt = makeMaterial(0x087e72);
  const shirtLight = makeMaterial(0x12a08a);
  const shorts = makeMaterial(0x243b53);
  const shoes = makeMaterial(0xf4f7f5);
  const hair = makeMaterial(0x26343a);
  const eyes = new THREE.MeshBasicMaterial({ color: 0x26343a });
  const avatar = new THREE.Group();
  scene.add(avatar);

  const chest = new THREE.Group();
  avatar.add(chest);
  chest.position.y = 0.98;

  const torso = makeCapsule(0.225, 0.39, shirt);
  torso.position.set(0, 0.39, 0);
  torso.scale.set(1.05, 1, 0.82);
  chest.add(torso);

  const shoulderShape = makeJoint(0.21, shirt);
  shoulderShape.position.set(0, 0.68, 0);
  shoulderShape.scale.set(1.45, 0.74, 0.78);
  chest.add(shoulderShape);

  const collar = makeCapsule(0.07, 0.08, shirtLight);
  collar.position.set(0, 0.67, 0.035);
  chest.add(collar);

  const neck = makeCapsule(0.07, 0.1, skin);
  neck.position.set(0, 0.77, 0);
  chest.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 0.99, 0);
  chest.add(head);
  const face = makeJoint(0.145, skinLight);
  face.scale.set(0.95, 1.08, 0.92);
  head.add(face);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.53),
    hair
  );
  hairCap.position.set(0, 0.035, -0.005);
  head.add(hairCap);

  for (const side of [-1, 1]) {
    const ear = makeJoint(0.035, skin);
    ear.position.set(side * 0.14, -0.005, 0);
    head.add(ear);
    const eye = makeJoint(0.012, eyes);
    eye.position.set(side * 0.047, 0.018, 0.132);
    head.add(eye);
  }

  const nose = makeJoint(0.018, skin);
  nose.position.set(0, -0.018, 0.14);
  head.add(nose);

  const pelvis = makeCapsule(0.18, 0.13, shorts);
  pelvis.position.set(0, 0.075, 0);
  chest.add(pelvis);

  function createArm(side: number) {
    const upperArm = new THREE.Group();
    upperArm.position.set(side * 0.25, 0.66, 0);
    chest.add(upperArm);

    const upper = makeCapsule(0.057, 0.24, shirt);
    upper.position.y = -0.16;
    upperArm.add(upper);
    const elbow = makeJoint(0.052, skin);
    elbow.position.y = -0.32;
    upperArm.add(elbow);

    const forearm = new THREE.Group();
    forearm.position.y = -0.32;
    upperArm.add(forearm);
    const lower = makeCapsule(0.047, 0.22, skinLight);
    lower.position.y = -0.15;
    forearm.add(lower);
    const hand = makeJoint(0.052, skinLight);
    hand.position.set(0, -0.3, 0.005);
    forearm.add(hand);
    return { upperArm, forearm };
  }

  const leftArm = createArm(-1);
  const rightArm = createArm(1);

  function createLeg(side: number) {
    const thigh = new THREE.Group();
    thigh.position.set(side * 0.095, 0.98, 0);
    avatar.add(thigh);
    const upper = makeCapsule(0.075, 0.3, shorts);
    upper.position.y = -0.19;
    thigh.add(upper);
    const knee = makeJoint(0.069, shorts);
    knee.position.y = -0.37;
    thigh.add(knee);

    const shin = new THREE.Group();
    shin.position.y = -0.37;
    thigh.add(shin);
    const lower = makeCapsule(0.057, 0.34, shorts);
    lower.position.y = -0.2;
    shin.add(lower);
    const ankle = makeJoint(0.052, skin);
    ankle.position.y = -0.39;
    shin.add(ankle);
    const foot = makeCapsule(0.065, 0.15, shoes);
    foot.rotation.z = Math.PI / 2;
    foot.position.set(0, -0.43, 0.055);
    shin.add(foot);
    return { thigh, shin, foot };
  }

  const leftLeg = createLeg(-1);
  const rightLeg = createLeg(1);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 40),
    new THREE.MeshBasicMaterial({
      color: 0x69847a,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.006;
  shadow.scale.set(1.2, 0.55, 1);
  scene.add(shadow);

  return {
    avatar,
    chest,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
  };
}

function disposeScene(scene: THREE.Scene) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      geometries.add(object.geometry);
      if (Array.isArray(object.material)) {
        object.material.forEach((material) => materials.add(material));
      } else {
        materials.add(object.material);
      }
    }
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
}

export function ExerciseAvatar({ movementName }: { movementName: string }) {
  const movementKind = getMovementKind(movementName);
  const stopRenderer = useRef<(() => void) | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(
    () => () => {
      stopRenderer.current?.();
      stopRenderer.current = null;
    },
    []
  );

  const onContextCreate = useCallback(
    (gl: ExpoWebGLRenderingContext) => {
      stopRenderer.current?.();
      setUnavailable(false);

      try {
        const width = gl.drawingBufferWidth;
        const height = gl.drawingBufferHeight;
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xeaf3ee);
        scene.fog = new THREE.Fog(0xeaf3ee, 4.6, 9);

        const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 30);
        camera.position.set(0, 1.23, 5.2);
        camera.lookAt(0, 1.04, 0);

        const canvas = {
          width,
          height,
          style: {},
          clientHeight: height,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        } as unknown as HTMLCanvasElement;
        const renderer = new THREE.WebGLRenderer({
          canvas,
          context: gl,
          antialias: true,
          alpha: false,
        });
        renderer.setPixelRatio(
          Platform.OS === "web" && typeof window !== "undefined"
            ? Math.min(window.devicePixelRatio || 1, 2)
            : 1
        );
        renderer.setSize(width, height);
        renderer.setClearColor(0xeaf3ee, 1);

        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(20, 20),
          new THREE.MeshStandardMaterial({ color: 0xeaf3ee, roughness: 1 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.008;
        scene.add(floor);

        scene.add(new THREE.HemisphereLight(0xf8fffb, 0x8ca99a, 2.2));
        const keyLight = new THREE.DirectionalLight(0xfff1de, 2.4);
        keyLight.position.set(-2.8, 4.2, 3.2);
        scene.add(keyLight);
        const fillLight = new THREE.DirectionalLight(0x8fd8c5, 1.2);
        fillLight.position.set(2.4, 2.6, -2.2);
        scene.add(fillLight);

        const avatar = createAvatar(scene);
        let active = true;
        let frame = 0;
        const render = (time: number) => {
          if (!active) return;
          const wave = Math.sin(time * 0.0028);
          const lift = (Math.sin(time * 0.0028 - Math.PI / 2) + 1) / 2;
          const counterWave = -wave;

          avatar.avatar.position.y = 0;
          avatar.avatar.rotation.z = 0;
          avatar.chest.position.y = 0.98;
          avatar.chest.rotation.x = 0;
          avatar.chest.scale.y = 1;
          avatar.head.rotation.z = 0;
          avatar.leftArm.upperArm.rotation.set(0, 0, 0);
          avatar.rightArm.upperArm.rotation.set(0, 0, 0);
          avatar.leftArm.forearm.rotation.set(0, 0, 0);
          avatar.rightArm.forearm.rotation.set(0, 0, 0);
          avatar.leftLeg.thigh.rotation.set(0, 0, 0);
          avatar.rightLeg.thigh.rotation.set(0, 0, 0);
          avatar.leftLeg.shin.rotation.set(0, 0, 0);
          avatar.rightLeg.shin.rotation.set(0, 0, 0);
          avatar.leftLeg.foot.rotation.z = Math.PI / 2;
          avatar.rightLeg.foot.rotation.z = Math.PI / 2;

          if (movementKind === "walk") {
            avatar.avatar.position.y = 0.025 + Math.abs(wave) * 0.035;
            avatar.leftArm.upperArm.rotation.z = wave * 0.28;
            avatar.rightArm.upperArm.rotation.z = counterWave * 0.28;
            avatar.leftArm.forearm.rotation.z = -0.12 + Math.max(0, wave) * 0.18;
            avatar.rightArm.forearm.rotation.z = -0.12 + Math.max(0, counterWave) * 0.18;
            avatar.leftLeg.thigh.rotation.z = wave * 0.23;
            avatar.rightLeg.thigh.rotation.z = counterWave * 0.23;
            avatar.leftLeg.shin.rotation.z = Math.max(0, counterWave) * 0.32;
            avatar.rightLeg.shin.rotation.z = Math.max(0, wave) * 0.32;
          } else if (movementKind === "sit") {
            avatar.avatar.position.y = -lift * 0.13;
            avatar.chest.rotation.x = lift * 0.08;
            avatar.leftArm.upperArm.rotation.z = -lift * 0.45;
            avatar.rightArm.upperArm.rotation.z = lift * 0.45;
            avatar.leftLeg.thigh.rotation.z = lift * 0.32;
            avatar.rightLeg.thigh.rotation.z = -lift * 0.32;
            avatar.leftLeg.shin.rotation.z = -lift * 0.42;
            avatar.rightLeg.shin.rotation.z = lift * 0.42;
          } else if (movementKind === "wall") {
            avatar.chest.rotation.x = -0.1 - lift * 0.08;
            avatar.leftArm.upperArm.rotation.x = -0.55 - lift * 0.22;
            avatar.rightArm.upperArm.rotation.x = -0.55 - lift * 0.22;
            avatar.leftArm.forearm.rotation.x = 0.5 + lift * 0.18;
            avatar.rightArm.forearm.rotation.x = 0.5 + lift * 0.18;
          } else if (movementKind === "arms") {
            const reach = 0.12 + lift * 0.48;
            avatar.leftArm.upperArm.rotation.z = -reach;
            avatar.rightArm.upperArm.rotation.z = reach;
            avatar.leftArm.forearm.rotation.z = 0.12 + lift * 0.12;
            avatar.rightArm.forearm.rotation.z = -0.12 - lift * 0.12;
            avatar.head.rotation.z = wave * 0.025;
          } else if (movementKind === "legs") {
            avatar.leftLeg.thigh.rotation.x = -wave * 0.28;
            avatar.rightLeg.thigh.rotation.x = counterWave * 0.28;
            avatar.leftLeg.shin.rotation.z = Math.max(0, wave) * 0.38;
            avatar.rightLeg.shin.rotation.z = Math.max(0, counterWave) * 0.38;
            avatar.leftArm.upperArm.rotation.z = -wave * 0.08;
            avatar.rightArm.upperArm.rotation.z = wave * 0.08;
          } else if (movementKind === "heels") {
            avatar.avatar.position.y = lift * 0.11;
            avatar.leftLeg.foot.rotation.z = Math.PI / 2 + lift * 0.13;
            avatar.rightLeg.foot.rotation.z = Math.PI / 2 + lift * 0.13;
            avatar.leftArm.upperArm.rotation.z = -0.08;
            avatar.rightArm.upperArm.rotation.z = 0.08;
          } else {
            avatar.chest.scale.y = 1 + lift * 0.025;
            avatar.leftArm.upperArm.rotation.z = wave * 0.08;
            avatar.rightArm.upperArm.rotation.z = -wave * 0.08;
          }

          renderer.render(scene, camera);
          gl.endFrameEXP();
          frame = requestAnimationFrame(render);
        };
        frame = requestAnimationFrame(render);
        stopRenderer.current = () => {
          active = false;
          cancelAnimationFrame(frame);
          renderer.dispose();
          disposeScene(scene);
        };
      } catch (error) {
        console.error("3D hareket önizlemesi başlatılamadı.", error);
        setUnavailable(true);
      }
    },
    [movementKind]
  );

  return (
    <View
      accessible
      accessibilityLabel={`${movementName} hareketi için özgün 3D animasyon`}
      style={styles.stage}
    >
      <View pointerEvents="none" style={styles.topBadge}>
        <View style={styles.liveDot} />
        <Text style={styles.badgeText}>3D HAREKET REHBERİ</Text>
      </View>
      {unavailable ? (
        <View style={styles.unavailable}>
          <Text style={styles.unavailableTitle}>3D önizleme açılamadı</Text>
          <Text style={styles.unavailableText}>
            Bu cihazın grafik desteğini kontrol edip tekrar deneyin.
          </Text>
        </View>
      ) : (
        <GLView
          accessibilityElementsHidden
          importantForAccessibility="no"
          onContextCreate={onContextCreate}
          msaaSamples={Platform.OS === "ios" ? 4 : undefined}
          style={styles.canvas}
        />
      )}
      <View pointerEvents="none" style={styles.bottomBadge}>
        <Text numberOfLines={1} style={styles.movementLabel}>
          {movementName}
        </Text>
        <Text style={styles.caption}>GENEL HAREKET GÖSTERİMİ</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: "100%",
    height: 270,
    position: "relative",
    overflow: "hidden",
    borderRadius: 18,
    backgroundColor: "#EAF3EE",
    borderWidth: 1,
    borderColor: "#D7E6DE",
  },
  canvas: {
    ...StyleSheet.absoluteFill,
  },
  topBadge: {
    position: "absolute",
    zIndex: 2,
    top: 13,
    left: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.8)",
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#12A08A",
  },
  badgeText: {
    color: "#31574D",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  bottomBadge: {
    position: "absolute",
    zIndex: 2,
    left: 14,
    right: 14,
    bottom: 12,
    alignItems: "center",
  },
  movementLabel: {
    color: "#23433F",
    fontSize: 12,
    fontWeight: "900",
    textAlign: "center",
  },
  caption: {
    color: "#71877E",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.9,
    marginTop: 3,
  },
  unavailable: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  unavailableTitle: {
    color: "#23433F",
    fontSize: 15,
    fontWeight: "900",
    textAlign: "center",
  },
  unavailableText: {
    color: "#657A71",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
    textAlign: "center",
  },
});
