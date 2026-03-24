import React, { useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

export default function ReactionTest() {
  const [state, setState] = useState<"waiting" | "ready" | "result">("waiting");
  const [startTime, setStartTime] = useState(0);
  const [result, setResult] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startTest = () => {
    setState("waiting");
    const delay = Math.random() * 3000 + 2000; // 2-5秒随机延迟
    timerRef.current = setTimeout(() => {
      setState("ready");
      setStartTime(Date.now());
    }, delay);
  };

  const handlePress = () => {
    if (state === "waiting") {
      // 太快了，抢跑！
      if (timerRef.current) clearTimeout(timerRef.current);
      alert("太快了，抢跑！");
      setState("result");
      setResult(-1);
    } else if (state === "ready") {
      const endTime = Date.now();
      setResult(endTime - startTime);
      setState("result");
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={state === "result" ? startTest : handlePress}
      style={[
        styles.container,
        {
          backgroundColor:
            state === "waiting"
              ? "#ff4444"
              : state === "ready"
                ? "#00ff00"
                : "#222",
        },
      ]}
    >
      <Text style={styles.text}>
        {state === "waiting" && "等到变绿点击..."}
        {state === "ready" && "点！！！"}
        {state === "result" &&
          (result === -1 ? "抢跑了！重来" : `${result} ms`)}
      </Text>
      {state === "result" && <Text style={styles.subText}>点击屏幕重试</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  text: {
    color: "#fff",
    fontSize: 40,
    fontWeight: "bold",
    textAlign: "center",
  },
  subText: { color: "#aaa", marginTop: 20, fontSize: 18 },
});
