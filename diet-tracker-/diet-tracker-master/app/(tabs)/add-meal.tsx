import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";

import { addFoodToMemory, findFoodCalories, getFoodMemory } from "../utils/foodMemory";
import { addMealForToday } from "../utils/dailyMeals";

type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snack" | "";

export default function AddMealScreen() {
  const router = useRouter();

  const [mealType, setMealType] = useState<MealType>("");
  const [mealName, setMealName] = useState("");
  const [calories, setCalories] = useState("");
  const [status, setStatus] = useState(""); 
  const [allFoods, setAllFoods] = useState<string[]>([]); 
  const [suggestions, setSuggestions] = useState<string[]>([]); 

  const mealTypes: MealType[] = ["Breakfast", "Lunch", "Dinner", "Snack"];

  // Hafızayı yükleme 
  useEffect(() => {
    const loadMemory = async () => {
      const memory = await getFoodMemory();
      setAllFoods(Object.keys(memory));
    };
    loadMemory();
  }, []);

  // Yazarken otomatik kalori bul 
  useEffect(() => {
    const checkAuto = async () => {
      const trimmed = mealName.trim();
      if (trimmed.length < 3) return;

      const found = await findFoodCalories(trimmed);
      if (typeof found === "number") {
        setCalories(String(found));
        setStatus(`Auto: ${trimmed} = ${found} kcal (from memory)`);
      }
    };
    checkAuto();
  }, [mealName]);

  // Yazarken öneri besin gösterme kısmı
  const handleSearch = (text: string) => {
    setMealName(text);
    if (text.length > 1) {
      const filtered = allFoods.filter(food => 
        food.toLowerCase().includes(text.toLowerCase())
      );
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }; 

  // Kaydetme fonksiyonu
  const handleSave = async () => {
    if (!mealName || !calories || !mealType) {
      setStatus("⚠️ Please select meal type, enter name and calories.");
      return;
    }

    await addMealForToday({
      name: mealName,
      calories: Number(calories),
      type: mealType as Exclude<MealType, "">,
      date: new Date().toISOString(),
    });

    await addFoodToMemory(mealName, Number(calories));

    setStatus(`💾 Saved: ${mealName} (${calories} kcal) as ${mealType}.`);
    setMealType("");
    setMealName("");
    setCalories("");

    router.push("/stats");
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Add Meal 🍽</Text>

      {/* Meal Type */}
      <Text style={styles.label}>Select Meal Type</Text>
      <View style={styles.typeContainer}>
        {mealTypes.map((type) => (
          <Pressable
            key={type}
            style={[
              styles.typeButton,
              mealType === type && styles.activeType,
            ]}
            onPress={() => setMealType(type)}
          >
            <Text style={[styles.typeText, mealType === type && { color: "#fff" }]}>
              {type}
            </Text>
          </Pressable>
        ))}
      </View>

      {mealType !== "" && (
        <Text style={styles.selected}>Selected: {mealType}</Text>
      )}

      {/* Food Name Girişi ve Akıllı Öneriler */}
      <View style={{ zIndex: 10 }}> 
        <TextInput
          style={styles.input}
          placeholder="Food name (e.g. Egg)"
          value={mealName}
          onChangeText={handleSearch} 
        />

        {suggestions.length > 0 && (
          <View style={styles.suggestionBox}>
            {suggestions.map((item, index) => (
              <Pressable 
                key={index} 
                style={styles.suggestionItem} 
                onPress={async () => {
                  setMealName(item);
                  setSuggestions([]); 
                  const found = await findFoodCalories(item); 
                  if (found) setCalories(String(found));
                }}
              >
                <Text style={styles.suggestionText}>🔍 {item}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {status !== "" && <Text style={styles.status}>{status}</Text>}

      {/* Calories */}
      <TextInput
        style={styles.input}
        placeholder="Calories (e.g. 250)"
        value={calories}
        onChangeText={setCalories}
        keyboardType="numeric"
      />

      {/* Save Meal */}
      <Pressable style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveText}>Save Meal</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#fff", flexGrow: 1 },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 15 },
  label: { fontSize: 16, marginBottom: 10, fontWeight: "600" },
  typeContainer: { flexDirection: "row", flexWrap: "wrap" },
  typeButton: { padding: 10, borderRadius: 8, backgroundColor: "#eee", margin: 5 },
  activeType: { backgroundColor: "#4CAF50" },
  typeText: { color: "#000", fontWeight: "500" },
  selected: { marginTop: 10, fontSize: 16, fontWeight: "500", color: "green" },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 12, borderRadius: 8, marginTop: 15 },
  status: { marginTop: 10, fontSize: 14, color: "#333" },
  saveButton: { marginTop: 25, padding: 15, backgroundColor: "#4CAF50", borderRadius: 10, alignItems: "center" },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  suggestionBox: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginTop: 2,
    maxHeight: 150,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 999,
  },
  suggestionItem: { padding: 15, borderBottomWidth: 1, borderBottomColor: "#eee" },
  suggestionText: { fontSize: 15, color: "#333", textTransform: "capitalize" },
});
