import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView ,Pressable } from "react-native";

import { getTodayMeals , deleteMeal } from "../utils/dailyMeals";

type Meal = {
  name: string;
  calories: number;
  type: "Breakfast" | "Lunch" | "Dinner" | "Snack";
};

const getEmoji = (name: string) => {
  const n = name.toLowerCase().trim();

  // --- 1. PROTEİN KAYNAKLARI ---
  if (n.includes("egg")) return "🍳";
  if (n.includes("chicken")) return "🍗";
  if (n.includes("beef") || n.includes("steak")) return "🥩";
  if (n.includes("salmon")) return "🐟";
  if (n.includes("turkey")) return "🦃";
  if (n.includes("yogurt") || n.includes("cottage cheese")) return "🥛";
  if (n.includes("lentils")) return "🥣";

  // --- 2. KARBONHİDRATLAR ---
  if (n.includes("oats")) return "🥣";
  if (n.includes("rice")) return "🍚";
  if (n.includes("pasta")) return "🍝";
  if (n.includes("bread")) return "🍞";
  if (n.includes("potato")) return "🥔";
  if (n.includes("corn")) return "🌽";

  // --- 3. SEBZE & MEYVELER ---
  if (n.includes("broccoli")) return "🥦";
  if (n.includes("spinach")) return "🥬";
  if (n.includes("apple")) return "🍎";
  if (n.includes("avocado")) return "🥑";
  if (n.includes("orange")) return "🍊";
  if (n.includes("carrot")) return "🥕";
  if (n.includes("blueberries")) return "🫐";
  if (n.includes("cucumber")) return "🥒";
  if (n.includes("tomato")) return "🍅";
  if (n.includes("banana")) return "🍌";
  if (n.includes("strawberries")) return "🍓";

  // --- 4.YAĞLAR ---
  if (n.includes("olive oil") || n.includes("coconut oil")) return "🫗";
  if (n.includes("butter")) return "🧈";
  if (n.includes("walnuts") || n.includes("almonds") || n.includes("almond") || n.includes("cashews")) return "🥜";
  if (n.includes("chia") || n.includes("seeds") || n.includes("flaxseed")) return "🌱";
  if (n.includes("pesto")) return "🌿";
  if (n.includes("tahini")) return "🍯";
  if (n.includes("mayonnaise")) return "🍶";

  // --- 5. İÇECEKLER ---
  if (n.includes("water")) return "💧";
  if (n.includes("latte") || n.includes("cappuccino") || n.includes("coffee")) return "☕";
  if (n.includes("tea")) return "🍵";
  if (n.includes("orange juice")) return "🥤";
  if (n.includes("ayran")) return "🥛";
  if (n.includes("coke")) return "🥫";
  if (n.includes("smoothie")) return "🍹";

  // Hiçbiri tutmazsa genel yemek emojisi
  return "🍲"; 
};
export default function StatsScreen() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [breakfast, setBreakfast] = useState(0);
  const [lunch, setLunch] = useState(0);
  const [dinner, setDinner] = useState(0);
  const [snack, setSnack] = useState(0);
  const [total, setTotal] = useState(0);
  const [viewMode, setViewMode] = useState<"day" | "week">("day"); 

  const calculateStats = (data: Meal[]) => {
    let b = 0, l = 0, d = 0, s = 0;
    data.forEach((meal) => {
      if (meal.type === "Breakfast") b += meal.calories;
      if (meal.type === "Lunch") l += meal.calories;
      if (meal.type === "Dinner") d += meal.calories;
      if (meal.type === "Snack") s += meal.calories;
    });
    setBreakfast(b); setLunch(l); setDinner(d); setSnack(s);
    setTotal(b + l + d + s);
  };

  const handleDelete = async (index: number) => {
    const updated = await deleteMeal(index);
    setMeals(updated);
    calculateStats(updated);
  };

  useEffect(() => {
    const loadMeals = async () => {
      const data = await getTodayMeals();
      setMeals(data);
      calculateStats(data);
    };
    loadMeals();
  }, []);

  // HAFTALIK VERİ HESAPLAMA
  const weeklyData = [0, 0, 0, 0, 0, 0, 0];
  meals.forEach((meal: any) => {
    if (meal.date) {
      const mealDate = new Date(meal.date);
      let dayIndex = mealDate.getDay() - 1; 
      if (dayIndex === -1) dayIndex = 6; 
      weeklyData[dayIndex] += meal.calories;
    }
  });

  const weeklyTotal = weeklyData.reduce((a, b) => a + b, 0);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.tabContainer}>
        <Pressable 
          style={[styles.tab, viewMode === "day" && styles.activeTab]} 
          onPress={() => setViewMode("day")}
        >
          <Text style={viewMode === "day" ? styles.activeTabText : styles.tabText}>Today</Text>
        </Pressable>
        <Pressable 
          style={[styles.tab, viewMode === "week" && styles.activeTab]} 
          onPress={() => setViewMode("week")}
        >
          <Text style={viewMode === "week" ? styles.activeTabText : styles.tabText}>This Week</Text>
        </Pressable>
      </View>

      {viewMode === "day" ? (
        <>
          <Text style={styles.title}>Today Overview</Text>
          <View style={styles.totalBox}>
            <Text style={styles.totalText}>Total Calories</Text>
            <Text style={styles.totalValue}>{total} kcal</Text>
          </View>

          <View style={styles.plateContainer}>
            <View style={styles.plate}>
              <View style={styles.innerPlate}>
                {meals.length === 0 ? (
                  <Text style={styles.emptyPlateText}>Tabak boş...</Text>
                ) : (
                  <View style={styles.emojiGrid}>
                    {meals.map((m, i) => (
                      <Text key={i} style={styles.plateEmoji}>{getEmoji(m.name)}</Text>
                    ))}
                  </View>
                )}
              </View>
            </View>
            <Text style={styles.plateLabel}>Today's Plate 🍽️</Text>
          </View>

          <View style={styles.row}>
            <View style={styles.card}><Text style={styles.cardTitle}>Breakfast</Text><Text style={styles.cardValue}>{breakfast} kcal</Text></View>
            <View style={styles.card}><Text style={styles.cardTitle}>Lunch</Text><Text style={styles.cardValue}>{lunch} kcal</Text></View>
          </View>
          <View style={styles.row}>
            <View style={styles.card}><Text style={styles.cardTitle}>Dinner</Text><Text style={styles.cardValue}>{dinner} kcal</Text></View>
            <View style={styles.card}><Text style={styles.cardTitle}>Snack</Text><Text style={styles.cardValue}>{snack} kcal</Text></View>
          </View>

          <Text style={styles.listTitle}>Meals today</Text>
          {meals.map((m, i) => (
            <View key={i} style={styles.mealRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.mealName}>{getEmoji(m.name)} {m.name} ({m.type})</Text>
                <Text style={styles.mealCalories}>{m.calories} kcal</Text>
              </View>
              <Pressable onPress={() => handleDelete(i)} style={styles.deleteButton}>
                <Text style={styles.deleteButtonText}>✕</Text>
              </Pressable>
            </View>
          ))}
          {meals.length === 0 && <Text style={styles.empty}>No meals added today.</Text>}
        </>
      ) : (
        <View>
          <Text style={styles.title}>Weekly Report</Text>
          <View style={styles.weeklyCard}>
            <Text style={styles.weeklyLabel}>Weekly Total</Text>
            <Text style={styles.weeklyValue}>{weeklyTotal} kcal</Text>
            <Text style={styles.weeklySub}>Average: {Math.round(weeklyTotal / 7)} kcal / day</Text>
          </View>

          <View style={styles.chartContainer}>
            {weeklyData.map((kcal, index) => (
              <View key={index} style={styles.barWrapper}>
                <View 
                  style={[
                    styles.bar, 
                    { 
                      height: kcal === 0 ? 5 : Math.min((kcal / 2500) * 120, 120), 
                      backgroundColor: kcal > 2000 ? '#FF9500' : '#4CAF50',
                      opacity: kcal === 0 ? 0.3 : 1 
                    }
                  ]} 
                />
                <Text style={styles.barLabel}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.listTitle}>Daily Summaries</Text>
          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((dayName, index) => (
            <View key={dayName} style={styles.daySummaryRow}>
              <Text style={styles.dayText}>{dayName}</Text>
              <Text style={[
                styles.dayKcal, 
                weeklyData[index] > 0 && { color: '#4CAF50', fontWeight: 'bold' }
              ]}>
                {weeklyData[index]} kcal
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#fff", flexGrow: 1 },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 20 },
  tabContainer: { flexDirection: 'row', backgroundColor: '#f0f0f0', borderRadius: 12, padding: 5, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: '#fff', elevation: 3 },
  tabText: { color: '#666', fontWeight: '600' },
  activeTabText: { color: '#4CAF50', fontWeight: 'bold' },
  weeklyCard: { backgroundColor: '#E8F5E9', padding: 25, borderRadius: 20, alignItems: 'center', marginBottom: 20 },
  weeklyLabel: { fontSize: 16, color: '#2E7D32' },
  weeklyValue: { fontSize: 34, fontWeight: 'bold', color: '#1B5E20' },
  weeklySub: { fontSize: 14, color: '#4CAF50' },
  chartContainer: { height: 180, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', backgroundColor: '#f9f9f9', borderRadius: 20, padding: 15, marginBottom: 20 },
  barWrapper: { alignItems: 'center' },
  bar: { width: 20, borderRadius: 10, marginBottom: 5 },
  barLabel: { fontSize: 12, color: '#666', fontWeight: '600' },
  daySummaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  dayText: { fontSize: 16, fontWeight: '500' },
  dayKcal: { fontSize: 16, color: '#666' },
  totalBox: { padding: 20, borderRadius: 15, backgroundColor: "#4CAF50", marginBottom: 20, alignItems: "center" },
  totalText: { color: "#fff", fontSize: 16 },
  totalValue: { color: "#fff", fontSize: 30, fontWeight: "bold" },
  listTitle: { fontSize: 20, fontWeight: "600", marginVertical: 15 },
  mealRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 12, borderBottomWidth: 1, borderColor: "#eee" },
  mealName: { fontSize: 15 },
  mealCalories: { fontSize: 14, color: "#666" },
  plateContainer: { alignItems: 'center', marginVertical: 10 },
  plate: { width: 160, height: 160, borderRadius: 80, backgroundColor: '#f9f9f9', borderWidth: 4, borderColor: '#eee', justifyContent: 'center', alignItems: 'center' },
  innerPlate: { width: 130, height: 130, borderRadius: 65, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  plateEmoji: { fontSize: 24, margin: 2 },
  plateLabel: { marginTop: 10, fontWeight: '700', color: '#4CAF50' },
  emptyPlateText: { color: '#ccc', fontStyle: 'italic' },
  deleteButton: { backgroundColor: "#ffeded", width: 30, height: 30, borderRadius: 15, justifyContent: "center", alignItems: "center" },
  deleteButtonText: { color: "#FF3B30", fontWeight: "bold" },
  empty: { textAlign: "center", marginTop: 20, color: "gray" },
  row: { flexDirection: "row", justifyContent: "space-between" },
  card: { width: "48%", backgroundColor: "#f2f2f2", padding: 15, borderRadius: 12, marginBottom: 15, alignItems: "center" },
  cardTitle: { fontSize: 14, fontWeight: "500" },
  cardValue: { fontSize: 18, marginTop: 5, fontWeight: "bold" },
});
