import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const { width, height } = Dimensions.get("window");

// 游戏的物理参数
const TARGET_SIZE = 40;
const BOUND_WIDTH = width - TARGET_SIZE;
const BOUND_HEIGHT = height - 200; // 留出顶部 HUD 空间

export default function FpsTrainer() {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isActive, setIsActive] = useState(false);

  // 1. 目标点的位置偏移（相对于中心）
  const targetX = useSharedValue(0);
  const targetY = useSharedValue(0);

  // 2. 准心（视角的滑动量，模拟玩家拉枪）
  const crosshairX = useSharedValue(0);
  const crosshairY = useSharedValue(0);

  // 3. 开始挑战逻辑 (Zenith - 跟枪模式)
  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setIsActive(true);
    resetCrosshair();
    startTargetMovement();
  };

  const resetCrosshair = () => {
    crosshairX.value = 0;
    crosshairY.value = 0;
  };

  // 4. 核心：让目标像图片里一样“晃动”
  // 这是跟枪上瘾的根源：随机速度、随机方向、随机时间
  const startTargetMovement = () => {
    // 基础随机移动：左右上下晃动
    targetX.value = withRepeat(
      withSequence(
        withTiming((Math.random() - 0.5) * BOUND_WIDTH, {
          duration: Math.random() * 1000 + 500,
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        }),
        withTiming((Math.random() - 0.5) * BOUND_WIDTH, {
          duration: Math.random() * 1000 + 500,
          easing: Easing.bezier(0.42, 0, 0.58, 1),
        }),
      ),
      -1, // 无限重复
      true, // 反向播放
    );

    targetY.value = withRepeat(
      withSequence(
        withTiming((Math.random() - 0.5) * BOUND_HEIGHT, {
          duration: Math.random() * 1000 + 500,
        }),
        withTiming((Math.random() - 0.5) * BOUND_HEIGHT, {
          duration: Math.random() * 1000 + 500,
        }),
      ),
      -1,
      true,
    );
  };

  const stopTargetMovement = () => {
    cancelAnimation(targetX);
    cancelAnimation(targetY);
  };

  // 5. 计时器与结束逻辑
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      stopTargetMovement();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); // 模拟结束声
      // 此处可以加入得分弹窗和段位，我们暂略以便快速看效果
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  // 6. 核心击中判定逻辑 (Zenith - 跟枪击中)
  const handleHit = () => {
    if (!isActive) return;
    // 增加分数
    setScore((s) => s + 1);

    // 物理震动反馈 (跟枪上瘾点)
    // 我们可以用轻量级震动，模拟开火的节奏感
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // 跟枪模式通常目标点被击中后不消失，而是继续跑
    // 或者给玩家 1 分钟看能跟多久，这里我们采用每点击一次目标刷新的瞬时拉枪变种跟枪模式。
    // 为了让你体验滑动和刷新的区别，我们把红点位置强制刷新。
    stopTargetMovement();
    spawnTarget(); // 这里是一个瞬时拉枪的混合模式，但增加了目标出现后的自动晃动。
  };

  // 辅助函数：快速随机位置
  const spawnTarget = () => {
    targetX.value = (Math.random() - 0.5) * BOUND_WIDTH;
    targetY.value = (Math.random() - 0.5) * BOUND_HEIGHT;
    startTargetMovement();
  };

  // 7. 手势滑动层（模拟转动视角，准心在图片里是固定的）
  // 虽然图片里准心固定，但玩家其实在滑动转动视角。
  // 我们在屏幕加一个全屏的手势，让红点（世界）跟着手滑动而移动，准心不动。
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      // 准心位置（我们这里简化为直接移动准心，而不是视角滑动）
      crosshairX.value = event.translationX;
      crosshairY.value = event.translationY;
    })
    .onEnd(() => {
      // 回归原点
      crosshairX.value = withSpring(0);
      crosshairY.value = withSpring(0);
    });

  // 准心样式 (图片里的白色十字准心)
  const crosshairAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: crosshairX.value },
      { translateY: crosshairY.value },
    ],
  }));

  // 目标点样式 (红点)
  const targetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: targetX.value }, { translateY: targetY.value }],
  }));

  return (
    <GestureHandlerRootView style={styles.container}>
      {/* 顶部 HUD */}
      <View style={styles.header}>
        <Text style={styles.statText}>时间: {timeLeft}s</Text>
        <Text style={[styles.statText, { color: "#00ff00" }]}>
          击中: {score}
        </Text>
      </View>

      {/* 模拟白色十字准心 (固定中心) */}
      <View style={styles.crosshairBackground}>
        <View style={styles.crosshairVertical} />
        <View style={styles.crosshairHorizontal} />
      </View>

      {/* 核心训练区域：这里我们做一个点击目标的瞬时拉枪变种模式，但增加了目标出现后的自动晃动移动。
          在跟枪中，准心一般不动，屏幕全屏滑动移动背景（也就是把准心对准目标）。
          我们为了开发简单，先把红点（目标）作为点击目标，准心保持固定不动。
      */}
      {isActive ? (
        <Animated.View style={[styles.targetWrapper, targetAnimatedStyle]}>
          <Pressable onPress={handleHit} hitSlop={15}>
            {/* 这个红圈就是图片里那个随机移动的目标 */}
            <View style={styles.target} />
          </Pressable>
        </Animated.View>
      ) : (
        <Pressable style={styles.startBtn} onPress={startGame}>
          <Text style={styles.startBtnText}>点击开始挑战 (跟枪模式)</Text>
        </Pressable>
      )}

      {/* 如果你想体验全屏滑动视角拉枪（像图片里那样准心固定不动），请告诉我，
          我们可以加上全屏 Pan 手势，让红点（世界）反向移动来对准准心。
          现在为了演示移动目标，我们先用这种准心固定，点击目标的方式。
      */}

      <Text style={styles.footer}>ZENITH | TRACKING TRAINER v1.1</Text>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101010",
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    position: "absolute",
    top: 60,
    width: "90%",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statText: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "900",
    fontStyle: "italic",
    letterSpacing: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
  },
  crosshairBackground: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    opacity: 0.8,
  },
  crosshairVertical: {
    width: 2,
    height: "100%",
    backgroundColor: "#fff",
    borderRadius: 1,
  },
  crosshairHorizontal: {
    width: "100%",
    height: 2,
    backgroundColor: "#fff",
    borderRadius: 1,
  },
  targetWrapper: { position: "absolute" },
  target: {
    width: TARGET_SIZE,
    height: TARGET_SIZE,
    borderRadius: TARGET_SIZE / 2,
    backgroundColor: "#ff0000",
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#ff0000",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 15,
  },
  startBtn: {
    backgroundColor: "#00ff00",
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 30,
    elevation: 10,
    shadowColor: "#00ff00",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  startBtnText: { color: "#000", fontSize: 20, fontWeight: "bold" },
  footer: {
    position: "absolute",
    bottom: 40,
    color: "#2a2a2a",
    fontSize: 12,
    letterSpacing: 5,
  },
});
