import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  Easing,
  FadeIn,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const { width, height } = Dimensions.get("window");
const TARGET_SIZE = 80;

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export default function NeuroBeatFinal() {
  const router = useRouter();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDead, setIsDead] = useState(false);
  const [activeTargets, setActiveTargets] = useState<any[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [level, setLevel] = useState(1);

  // 难度配置
  const spawnInterval = useRef(900);
  const targetLifespan = useRef(1200);

  const screenShake = useSharedValue(0);
  const heatIntensity = useSharedValue(0);

  // --- 击碎粒子逻辑 ---
  const createExplosion = (x: number, y: number) => {
    const newParticles: Particle[] = Array.from({ length: 6 }).map((_, i) => ({
      id: Date.now() + i,
      x: x + TARGET_SIZE / 2,
      y: y + TARGET_SIZE / 2,
      vx: (Math.random() - 0.5) * 12,
      vy: (Math.random() - 0.5) * 12,
    }));
    setParticles((prev) => [...prev, ...newParticles]);
    setTimeout(() => {
      setParticles((prev) =>
        prev.filter((p) => !newParticles.find((np) => np.id === p.id)),
      );
    }, 500);
  };

  const upgradeDifficulty = useCallback(() => {
    spawnInterval.current = Math.max(spawnInterval.current * 0.9, 320);
    targetLifespan.current = Math.max(targetLifespan.current - 60, 550);
    heatIntensity.value = withSequence(
      withTiming(1, { duration: 100 }),
      withTiming(0, { duration: 400 }),
    );
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, []);

  const triggerDeath = () => {
    setIsDead(true);
    setIsPlaying(false);
    setActiveTargets([]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    screenShake.value = withSequence(
      withTiming(-20),
      withTiming(20),
      withTiming(0),
    );
  };

  const spawnTarget = useCallback(() => {
    if (isDead || !isPlaying) return;
    const newTarget = {
      id: Date.now() + Math.random(),
      x: Math.random() * (width - TARGET_SIZE - 60) + 30,
      y: Math.random() * (height - TARGET_SIZE - 250) + 150,
    };
    setActiveTargets((prev) => [...prev, newTarget]);

    setTimeout(() => {
      setActiveTargets((current) => {
        if (current.find((t) => t.id === newTarget.id) && isPlaying) {
          runOnJS(triggerDeath)();
          return [];
        }
        return current;
      });
    }, targetLifespan.current);
  }, [isPlaying, isDead]);

  const handleHit = (target: any) => {
    if (isDead) return;
    setActiveTargets((prev) => prev.filter((t) => t.id !== target.id));
    createExplosion(target.x, target.y);

    const newCombo = combo + 1;
    setCombo(newCombo);
    setScore((s) => s + 100 * level);

    if (newCombo % 10 === 0) {
      setLevel((l) => l + 1);
      upgradeDifficulty();
    }

    // 震感随连击增强
    const shakeAmt = Math.min(newCombo / 2, 10);
    screenShake.value = withSequence(
      withTiming(-shakeAmt, { duration: 20 }),
      withTiming(shakeAmt, { duration: 20 }),
      withTiming(0),
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  useEffect(() => {
    let timer: any;
    const loop = () => {
      if (isPlaying && !isDead) {
        spawnTarget();
        timer = setTimeout(loop, spawnInterval.current);
      }
    };
    loop();
    return () => clearTimeout(timer);
  }, [isPlaying, isDead]);

  const animatedMain = useAnimatedStyle(() => ({
    transform: [{ translateX: screenShake.value }],
    borderWidth: interpolate(heatIntensity.value, [0, 1], [0, 8]),
    borderColor: "#FF4655",
  }));

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar hidden />

      <Animated.View style={[styles.main, animatedMain]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="close" size={32} color="#444" />
          </TouchableOpacity>
          <View style={{ alignItems: "center" }}>
            <Text style={styles.lvlLabel}>LVL {level}</Text>
            <Text style={styles.scoreText}>{score.toLocaleString()}</Text>
          </View>
          <View style={{ width: 32 }} />
        </View>

        {/* 连击背景大字 */}
        {combo > 0 && (
          <View style={styles.comboBg}>
            <Text style={styles.comboBgText}>{combo}</Text>
          </View>
        )}

        <View style={styles.playField}>
          {isPlaying &&
            activeTargets.map((t) => (
              <TargetNode
                key={t.id}
                target={t}
                lifespan={targetLifespan.current}
                onPress={() => handleHit(t)}
              />
            ))}
          {particles.map((p) => (
            <ParticleNode key={p.id} particle={p} />
          ))}

          {(!isPlaying || isDead) && (
            <View style={styles.overlay}>
              <MaterialCommunityIcons
                name={isDead ? "skull" : "sine-wave"}
                size={80}
                color={isDead ? "#FF4655" : "#fff"}
              />
              <Text style={styles.title}>
                {isDead ? "NEURAL COLLAPSE" : "NEURO BEAT"}
              </Text>
              {isDead && (
                <Text style={styles.resText}>
                  SCORE: {score} | LEVEL: {level}
                </Text>
              )}
              <TouchableOpacity
                style={styles.btn}
                onPress={() => {
                  setIsDead(false);
                  setIsPlaying(true);
                  setScore(0);
                  setCombo(0);
                  setLevel(1);
                  spawnInterval.current = 900;
                  targetLifespan.current = 1200;
                }}
              >
                <Text style={styles.btnText}>
                  {isDead ? "REBOOT" : "INITIALIZE"}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

// 靶点组件 (带缩放判定环)
function TargetNode({ target, lifespan, onPress }: any) {
  const shrink = useSharedValue(1);
  useEffect(() => {
    shrink.value = withTiming(0, { duration: lifespan, easing: Easing.linear });
  }, []);
  const animRing = useAnimatedStyle(() => ({
    transform: [{ scale: shrink.value }],
    opacity: shrink.value,
    borderColor: shrink.value < 0.3 ? "#FF4655" : "#fff",
  }));

  return (
    <Animated.View
      entering={FadeIn.duration(100)}
      style={[styles.node, { left: target.x, top: target.y }]}
    >
      <Pressable onPress={onPress} style={styles.nodeTouch}>
        <Animated.View style={[styles.nodeRing, animRing]} />
        <View style={styles.nodeCore} />
      </Pressable>
    </Animated.View>
  );
}

// 粒子组件
function ParticleNode({ particle }: { particle: Particle }) {
  const mX = useSharedValue(0);
  const mY = useSharedValue(0);
  const op = useSharedValue(1);
  useEffect(() => {
    mX.value = withTiming(particle.vx * 8, { duration: 400 });
    mY.value = withTiming(particle.vy * 8, { duration: 400 });
    op.value = withTiming(0, { duration: 400 });
  }, []);
  const anim = useAnimatedStyle(() => ({
    transform: [{ translateX: mX.value }, { translateY: mY.value }],
    opacity: op.value,
  }));
  return (
    <Animated.View
      style={[styles.particle, { left: particle.x, top: particle.y }, anim]}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  main: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 60,
    paddingHorizontal: 20,
    zIndex: 30,
  },
  lvlLabel: {
    color: "#FF4655",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 4,
  },
  scoreText: { color: "#fff", fontSize: 32, fontWeight: "900" },
  comboBg: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    opacity: 0.1,
  },
  comboBgText: {
    color: "#fff",
    fontSize: 200,
    fontWeight: "900",
    fontStyle: "italic",
  },
  playField: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.8)",
    zIndex: 40,
  },
  title: { color: "#fff", fontSize: 28, fontWeight: "900", marginTop: 15 },
  resText: { color: "#888", fontSize: 16, marginTop: 10, fontWeight: "bold" },
  btn: {
    backgroundColor: "#FF4655",
    paddingVertical: 18,
    paddingHorizontal: 50,
    borderRadius: 2,
    marginTop: 30,
  },
  btnText: { color: "#fff", fontWeight: "900", letterSpacing: 2 },
  node: {
    position: "absolute",
    width: TARGET_SIZE,
    height: TARGET_SIZE,
    zIndex: 10,
  },
  nodeTouch: { flex: 1, justifyContent: "center", alignItems: "center" },
  nodeRing: {
    position: "absolute",
    width: "100%",
    height: "100%",
    borderRadius: 40,
    borderWidth: 3,
  },
  nodeCore: {
    width: "35%",
    height: "35%",
    borderRadius: 20,
    backgroundColor: "#fff",
    shadowColor: "#fff",
    shadowRadius: 15,
    shadowOpacity: 0.8,
  },
  particle: {
    position: "absolute",
    width: 4,
    height: 4,
    backgroundColor: "#FF4655",
    borderRadius: 2,
  },
});
