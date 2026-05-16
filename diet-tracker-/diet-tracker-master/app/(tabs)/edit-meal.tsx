import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snack" | "";

type Meal = {
  id: number;
  type: string;
  name: string;
  calories: number;
  date?: string;
};

export default function EditMealScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [mealType, setMealType] = useState<MealType>("");
  const [mealName, setMealName] = useState("");
  const [calories, setCalories] = useState("");
  const [showTypes, setShowTypes] = useState(false);

  const mealTypes: MealType[] = ["Breakfast", "Lunch", "Dinner", "Snack"];

  // Seçilen id'ye göre global.meals'ten öğünü bul
  useEffect(() => {
    const g = global as any;
    const meals = (g.meals as Meal[]) || [];
    if (!id) return;

    const numericId = Number(id);
    const found = meals.find((m) => m.id === numericId);
    if (found) {
      setMealType(found.type as MealType);
      setMealName(found.name);
      setCalories(String(found.calories));
      setShowTypes(false); // seçili tür tek başına gözüksün
    } else {
      alert("Meal not found");
      router.back();
    }
  }, [id]);

  const handleSave = () => {
    if (!mealType || !mealName || !calories) {
      alert("Please fill all fields!");
      return;
    }

    const g = global as any;
    const meals = (g.meals as Meal[]) || [];
    const numericId = Number(id);

    const updated = meals.map((m) =>
      m.id === numericId
        ? {
            ...m,
            type: mealType,
            name: mealName,
            calories: Number(calories),
          }
        : m
    );

    g.meals = updated;
    console.log("Meal updated:", numericId);

    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>✏️ Edit Meal</Text>

      {/* MEAL TYPE */}
      <View style={styles.field}>
        <Text style={styles.label}>Meal Type</Text>

        {showTypes ? (
          <View style={styles.typeList}>
            {mealTypes.map((type) => {
              const selected = mealType === type;
              return (
                <Pressable
                  key={type}
                  style={[
                    styles.typeItem,
                    selected && styles.typeItemSelected,
                  ]}
                  onPress={() => {
                    setMealType(type);
                    setShowTypes(false);
                  }}
                >
                  <Text
                    style={[
                      styles.typeItemText,
                      selected && styles.typeItemTextSelected,
                    ]}
                  >
                    {type}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <Pressable
            style={[styles.typeItem, styles.typeItemSelected]}
            onPress={() => setShowTypes(true)}
          >
            <Text style={[styles.typeItemText, styles.typeItemTextSelected]}>
              {mealType}
            </Text>
            <Text style={styles.changeText}>(change)</Text>
          </Pressable>
        )}
      </View>

      {/* MEAL NAME */}
      <View style={styles.field}>
        <Text style={styles.label}>Meal Name</Text>
        <TextInput
          style={styles.input}
          value={mealName}
          onChangeText={setMealName}
        />
      </View>

      {/* CALORIES */}
      <View style={styles.field}>
        <Text style={styles.label}>Calories (kcal)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={calories}
          onChangeText={setCalories}
        />
      </View>

      <Pressable style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>Save Changes</Text>
      </Pressable>

      <Pressable style={styles.cancelButton} onPress={() => router.back()}>
        <Text style={styles.cancelButtonText}>Cancel</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#F4F4F4",
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 25,
  },
  field: {
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  typeList: {
    gap: 8,
  },
  typeItem: {
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  typeItemSelected: {
    backgroundColor: "#4CAF50",
    borderColor: "#4CAF50",
  },
  typeItemText: {
    fontSize: 14,
    color: "#222",
  },
  typeItemTextSelected: {
    color: "#fff",
    fontWeight: "600",
  },
  changeText: {
    fontSize: 12,
    color: "#f0f0f0",
  },
  saveButton: {
    marginTop: 10,
    backgroundColor: "#4CAF50",
    paddingVertical: 14,
    borderRadius: 100,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 10,
  },
  cancelButtonText: {
    color: "#555",
  },
});
