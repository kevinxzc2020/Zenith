import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function HomeScreen() {
  const router = useRouter();

  const menuItems = [
    {
      id: "mbti",
      title: "PERSONA\nMBTI TEST",
      icon: "stats-chart-outline",
      color: "#00ff00",
      route: "/mbti-test",
    },
    {
      id: "flick",
      title: "FLICK\nAIM TRAINER",
      icon: "target",
      color: "#ff4444",
      isMCI: true,
      route: "/games/flick",
    },
    {
      id: "tracking",
      title: "TRACKING\nSPECIALIST",
      icon: "eye-outline",
      color: "#44aaff",
      route: "/games/tracking",
    },
    {
      id: "chimp",
      title: "CHIMP\nMEMORY TEST",
      icon: "grid-outline",
      color: "#ffa500",
      route: "/games/chimp",
    },
    {
      id: "reaction",
      title: "REFLEX\nREACTION TIME",
      icon: "flash-outline",
      color: "#ffd700",
      route: "/games/reaction",
    },
    {
      id: "rank",
      title: "GLOBAL\nLEADERBOARD",
      icon: "trophy-outline",
      color: "#ffffff",
      route: "/leaderboard",
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>WELCOME TO</Text>
          <Text style={styles.logoText}>ZENITH</Text>
        </View>
        <TouchableOpacity style={styles.profileBtn}>
          <Ionicons name="person-circle-outline" size={32} color="#00ff00" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <LinearGradient
          colors={["#1a1a1a", "#0a0a0a"]}
          style={styles.fortuneCard}
        >
          <View style={styles.cardHeader}>
            <Ionicons name="sparkles" size={20} color="#ffd700" />
            <Text style={styles.cardTitle}>Daily Insight · SAGITTARIUS</Text>
          </View>
          <Text style={styles.fortuneDesc}>
            Current State: <Text style={{ color: "#00ff00" }}>Prime (98%)</Text>
            {"\n"}
            <Text style={{ fontSize: 12, color: "#666" }}>
              The stars suggest peak micro-control today. Perfect for a Chimp
              Test run.
            </Text>
          </Text>
        </LinearGradient>

        <View style={styles.grid}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuItem}
              onPress={() => router.push(item.route as any)}
            >
              <LinearGradient
                colors={["#1e1e1e", "#111"]}
                style={styles.menuGradient}
              >
                {item.isMCI ? (
                  <MaterialCommunityIcons
                    name={item.icon as any}
                    size={40}
                    color={item.color}
                  />
                ) : (
                  <Ionicons
                    name={item.icon as any}
                    size={40}
                    color={item.color}
                  />
                )}
                <Text style={styles.menuLabel}>{item.title}</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.adPlaceholder}>
          <Ionicons name="megaphone-outline" size={16} color="#333" />
          <Text
            style={{
              color: "#333",
              marginLeft: 10,
              fontSize: 10,
              fontWeight: "bold",
            }}
          >
            SPONSORED CONTENT
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", paddingHorizontal: 20 },
  header: {
    marginTop: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
  },
  welcomeText: {
    color: "#666",
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: "600",
  },
  logoText: {
    color: "#fff",
    fontSize: 38,
    fontWeight: "900",
    letterSpacing: 6,
  },
  profileBtn: { padding: 5 },
  scrollContent: { paddingBottom: 100 },
  fortuneCard: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    marginBottom: 25,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  cardTitle: { color: "#fff", marginLeft: 10, fontWeight: "700", fontSize: 15 },
  fortuneDesc: { color: "#aaa", lineHeight: 20, fontSize: 13 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  menuItem: { width: "48%", aspectRatio: 0.9, marginBottom: 15 },
  menuGradient: {
    flex: 1,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#222",
  },
  menuLabel: {
    color: "#fff",
    textAlign: "center",
    marginTop: 15,
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 1,
  },
  adPlaceholder: {
    height: 60,
    backgroundColor: "#0a0a0a",
    borderRadius: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#1a1a1a",
  },
});
