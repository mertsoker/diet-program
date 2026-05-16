import { useFocusEffect } from 'expo-router';
import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";

import {
  calculateDailyCalories,
  calculateDailyWaterLiters,
  UserProfile,
} from "../utils/healthCalculator";

import { getTodayMeals } from "../utils/dailyMeals";
import { getUserProfile } from "../utils/profile";
import { initDefaultFoods } from "../utils/foodMemory";

type Meal = {
  name: string;
  calories: number;
  type: "Breakfast" | "Lunch" | "Dinner" | "Snack";
};

export default function HomeScreen() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [todayMeals, setTodayMeals] = useState<Meal[]>([]);

  const [drunkCups, setDrunkCups] = useState(0); // İçilen bardak sayısını tutar
  const toggleCup = (index: number) => {
    if (index < drunkCups) {
      setDrunkCups(index); // Seçili bardağa basınca bardak sayısını düşürür
    } else {
      setDrunkCups(index + 1); // Yeni bardağa basınca arttırır
    }
  };

  //Default yemekleri belleğe ekleme işlemi (sadece ilk açılışta)
  useEffect(() => {
    initDefaultFoods();
  }, []);

  // Kullanıcı bilgilerini ve bugün yediklerini yükleme
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const user = await getUserProfile();
        
        // Eğer profil yoksa profil sayfasına yönlendir
        if (!user) {
          router.replace("/profile");
          return;
        }

        const meals = await getTodayMeals();
        setProfile(user);      //  Ad ve tema  anında güncellenir
        setTodayMeals(meals);  //  Kalori burada anında hesaplanır
      };
    loadData();
 
    return () => {}; // Temizlik fonksiyonu
    }, []) // useCallback burada bitiyot
  ); // useFocusEffect de burada biiyor

  if (!profile) {
    return (
      <View style={[styles.center, { flex: 1, justifyContent: 'center', alignItems: 'center' }]}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const dailyCalories = calculateDailyCalories(profile);
  const waterLiters = calculateDailyWaterLiters(profile.weight);
  const cups = Math.round((waterLiters / 0.25) );

  const eatenCalories = todayMeals.reduce(
    (total, meal) => total + meal.calories,
    0
  );
  const remaining = dailyCalories - eatenCalories;

// Her bardak 0.25L (250ml) olarak hesaplanırsa:
const drunkLiters = (drunkCups * 0.25).toFixed(2);
const isDark = profile?.theme === 'dark'; // Tema kontrolü

 return (
    <ScrollView style={[styles.container, isDark && { backgroundColor: "#121212" }]}>
      {/* Hello + Kişi Adı */}
    <Text style={[styles.hello, isDark && { color: "#fff" }]}>
      Hello {profile?.name || "User"} 👋
    </Text>
    <Text style={[styles.title, isDark && { color: "#fff" }]}>
      Your Smart Diet Assistant
    </Text>

      {/* Daily Calories Kartı */}
      <View style={[styles.card, isDark && { backgroundColor: "#1e1e1e" }]}>
        <Text style={[styles.cardTitle, isDark && { color: "#ccc" }]}>🎯 Daily Calorie Goal</Text>
        <Text style={[styles.big, isDark && { color: "#fff" }]}>{dailyCalories} kcal</Text>

        <View style={styles.row}>
          <Text style={isDark && { color: "#aaa" }}>Eaten today</Text>
          <Text style={isDark && { color: "#fff" }}>{eatenCalories} kcal</Text>
        </View>

        <View style={styles.row}>
          <Text style={isDark && { color: "#aaa" }}>Remaining</Text>
          <Text style={[isDark && { color: "#4CAF50" }, { fontWeight: 'bold' }]}>{remaining} kcal</Text>
        </View>
      </View>

      {/* Water Goal Kartı */}
      <View style={[styles.card, isDark && { backgroundColor: "#1e1e1e" }]}>
        <Text style={[styles.cardTitle, isDark && { color: "#ccc" }]}>💧 Your Daily Water Goal</Text>
        <Text style={[styles.big, isDark && { color: "#fff" }]}>
          {drunkLiters} / {waterLiters.toFixed(2)} L
        </Text>
        <Text style={[{ fontSize: 14, color: '#666', marginTop: -5 }, isDark && { color: '#888' }]}>
          ({drunkCups} / {cups} cups)
        </Text>

        <View style={styles.cupsRow}>
          {Array.from({ length: cups > 0 ? cups : 8 }).map((_, index) => (
            <Pressable 
              key={index} 
              onPress={() => toggleCup(index)}
              style={[
                styles.cup, 
                isDark && { backgroundColor: "#2C2C2C", borderColor: "#444" },
                index < drunkCups && { backgroundColor: '#2196F3', borderColor: '#1976D2' } 
              ]}
            >
              <Text style={[
                index < drunkCups ? { color: 'white', fontWeight: 'bold' } : { color: isDark ? '#fff' : '#000' }
              ]}>
                {index + 1}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Add Meal Button */}
      <Pressable
        style={styles.addBtn}
        onPress={() => router.push("/add-meal")}
      >
        <Text style={styles.addText}>+ Add Meal</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 15 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  hello: { fontSize: 18, marginTop: 10 },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 25 },

  card: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },

  cardTitle: { fontSize: 16, fontWeight: "600", marginBottom: 10 },
  big: { fontSize: 32, fontWeight: "bold", marginVertical: 10 },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },

  cupsRow: {
    flexDirection: "row",
    marginTop: 15,
    flexWrap: "wrap",
  },

  cup: {
    width: 45,    
    height: 45,     
    borderWidth: 1,
    borderColor: "#aaa",
    margin: 5,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff", // Başlangıçta beyaz olsun
  },
  addBtn: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 12,
    marginBottom: 50,
    alignItems: "center",
  },

  addText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
});
