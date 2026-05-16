import React, { useState, useEffect } from "react";
import { View, Text, TextInput, StyleSheet, Pressable, ScrollView, Switch, Alert } from "react-native";
import { useRouter } from "expo-router";
// dosyaları import ediyoruz
import { saveUserProfile, getUserProfile } from "../utils/profile";
import { calculateDailyCalories, calculateDailyWaterLiters, UserProfile, Gender, ActivityLevel } from "../utils/healthCalculator";

export default function ProfileScreen() {
  const router = useRouter();
  
  // Form başlangıç değerleri
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    gender: "female",
    age: 25,
    weight: 60,
    height: 165,
    activity: "Low",
    dailyCalories: 2000,
    dailyWater: 2.0,
    theme: "light"
  });

  // Sayfa açıldığında eski veriler varsa yükle
  useEffect(() => {
    const load = async () => {
      const saved = await getUserProfile();
      if (saved) setProfile(saved);
    };
    load();
  }, []);

  const handleSave = async () => {
    // Boş alan kontrolü
    if (!profile.name || !profile.weight || !profile.height) {
      Alert.alert("Missing Info", "Please fill in all fields! ✨");
      return;
    }

    //  Kalori ve Su hesabı
    const calGoal = calculateDailyCalories(profile);
    const waterGoal = calculateDailyWaterLiters(profile.weight);

    const finalProfile = {
      ...profile,
      dailyCalories: calGoal,
      dailyWater: waterGoal
    };

    // Hafızaya kaydet
    await saveUserProfile(finalProfile);
    
    Alert.alert("Success!", `Goals Set:\n🔥 ${calGoal} kcal\n💧 ${waterGoal} L Water`);
    
    // Kayıt başarılıysa ana sayfaya (index) yönlendir
    router.replace("/"); 
  };

  const isDark = profile.theme === "dark";

  return (
    <ScrollView contentContainerStyle={[styles.container, isDark && styles.darkBg]}>
      <Text style={[styles.title, isDark && styles.darkText]}>Create Your Profile 👤</Text>
      
      <View style={[styles.card, isDark && styles.darkCard]}>
        <Text style={styles.label}>Name</Text>
        <TextInput 
          style={[styles.input, isDark && styles.darkInput]} 
          value={profile.name} 
          onChangeText={(t) => setProfile({...profile, name: t})} 
          placeholder="Your Name"
          placeholderTextColor={isDark ? "#888" : "#ccc"}
        />

        <Text style={styles.label}>Gender</Text>
        <View style={styles.row}>
          {["male", "female"].map((g) => (
            <Pressable 
              key={g} 
              onPress={() => setProfile({...profile, gender: g as Gender})} 
              style={[styles.choiceBtn, profile.gender === g && styles.activeBtn]}
            >
              <Text style={[styles.choiceText, profile.gender === g && styles.activeText]}>
                {g === "male" ? "male" : "female"}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.row}>
           <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.label}>(kg)</Text>
              <TextInput 
                style={[styles.input, isDark && styles.darkInput]} 
                keyboardType="numeric" 
                value={profile.weight.toString()} 
                onChangeText={(t) => setProfile({...profile, weight: Number(t)})}
              />
           </View>
           <View style={{ flex: 1 }}>
              <Text style={styles.label}>Height (cm)</Text>
              <TextInput 
                style={[styles.input, isDark && styles.darkInput]} 
                keyboardType="numeric" 
                value={profile.height.toString()} 
                onChangeText={(t) => setProfile({...profile, height: Number(t)})}
              />
           </View>
        </View>

        <Text style={styles.label}>Activity Level</Text>
        <View style={styles.row}>
          {["Low", "Medium", "High"].map((a) => (
            <Pressable 
              key={a} 
              onPress={() => setProfile({...profile, activity: a as ActivityLevel})} 
              style={[styles.choiceBtn, profile.activity === a && styles.activeBtn]}
            >
              <Text style={[styles.choiceText, profile.activity === a && styles.activeText]}>{a}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[styles.card, isDark && styles.darkCard, styles.row, { justifyContent: 'space-between', alignItems: 'center' }]}>
        <Text style={styles.label}>Dark Mode 🌙</Text>
        <Switch 
          value={isDark} 
          onValueChange={(val) => setProfile({...profile, theme: val ? 'dark' : 'light'})} 
        />
      </View>

      <Pressable style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveText}> ✨ Save & Get Started 🚀</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#F7F7F7", flexGrow: 1 },
  darkBg: { backgroundColor: "#121212" },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 20, textAlign: "center", color: "#333" },
  darkText: { color: "#fff" },
  card: { backgroundColor: "#fff", padding: 20, borderRadius: 20, marginBottom: 15, elevation: 3 },
  darkCard: { backgroundColor: "#1E1E1E" },
  label: { fontSize: 14, color: "#888", marginBottom: 8, fontWeight: "600" },
  input: { backgroundColor: "#F0F0F0", padding: 12, borderRadius: 12, marginBottom: 15, fontSize: 16, color: "#333" },
  darkInput: { backgroundColor: "#2C2C2C", color: "#fff" },
  row: { flexDirection: "row", marginBottom: 15 },
  choiceBtn: { flex: 1, padding: 10, backgroundColor: "#F0F0F0", borderRadius: 10, alignItems: "center", marginHorizontal: 5 },
  activeBtn: { backgroundColor: "#4CAF50" },
  choiceText: { color: "#555", fontWeight: "bold" },
  activeText: { color: "#fff" },
  saveButton: { backgroundColor: "#4CAF50", padding: 18, borderRadius: 15, alignItems: "center", marginTop: 10 },
  saveText: { color: "#fff", fontSize: 18, fontWeight: "bold" }
});