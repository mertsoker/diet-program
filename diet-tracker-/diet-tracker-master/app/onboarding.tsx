import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { calculateDailyCalories, UserProfile, Gender, ActivityLevel } from "./utils/healthCalculator";
import { saveUserProfile } from "./utils/profile";

export default function OnboardingScreen() {
  const router = useRouter();

  const [gender, setGender] = useState<Gender>("female");
  const [age, setAge] = useState("21");
  const [height, setHeight] = useState("167");
  const [weight, setWeight] = useState("55");
  const [activity, setActivity] = useState<ActivityLevel>("Medium");

  const handleSave = async () => {
    const ageNum = Number(age);
    const heightNum = Number(height);
    const weightNum = Number(weight);

    // 1. Önce sayısal kontrolleri yapıyoruz
    if (!ageNum || !heightNum || !weightNum) {
      Alert.alert("Please fill all numeric fields correctly.");
      return;
    }
   // 1. Hesaplamayı yapıyoruz (Değişken ismine dikkat: calculatedCalories)
const calculatedCalories = calculateDailyCalories({
  gender,
  age: ageNum,
  height: heightNum,
  weight: weightNum,
  activity,
  dailyCalories: 0
});
    
    const profile: UserProfile = {
      gender,
      age: ageNum,
      height: heightNum,
      weight: weightNum,
      activity,
      dailyCalories: calculatedCalories,
    };

    await saveUserProfile(profile);
    Alert.alert("Profile saved ✅", "Your goals are now personalized.");
    router.replace("/(tabs)");
  };

  const renderOption = (
    label: string,
    selected: boolean,
    onPress: () => void
  ) => (
    <Pressable
      style={[styles.optionButton, selected && styles.optionSelected]}
      onPress={onPress}
    >
      <Text style={selected ? styles.optionTextSelected : styles.optionText}>
        {label}
      </Text>
    </Pressable>
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Welcome 👋</Text>
      <Text style={styles.subtitle}>
        Let’s personalize your daily calorie and water goals.
      </Text>

      <Text style={styles.sectionTitle}>Gender</Text>
      <View style={styles.row}>
        {renderOption("Female", gender === "female", () => setGender("female"))}
        {renderOption("Male", gender === "male", () => setGender("male"))}
      </View>

      <Text style={styles.sectionTitle}>Age</Text>
      <TextInput
        style={styles.input}
        value={age}
        onChangeText={setAge}
        keyboardType="numeric"
        placeholder="Age"
      />

      <Text style={styles.sectionTitle}>Height (cm)</Text>
      <TextInput
        style={styles.input}
        value={height}
        onChangeText={setHeight}
        keyboardType="numeric"
        placeholder="Height in cm"
      />

      <Text style={styles.sectionTitle}>Weight (kg)</Text>
      <TextInput
        style={styles.input}
        value={weight}
        onChangeText={setWeight}
        keyboardType="numeric"
        placeholder="Weight in kg"
      />

      <Text style={styles.sectionTitle}>Activity Level</Text>
      <View style={styles.row}>
        {renderOption("Low", activity === "Low", () => setActivity("Low"))}
        {renderOption("Medium", activity === "Medium", () =>
          setActivity("Medium")
        )}
        {renderOption("High", activity === "High", () => setActivity("High"))}
      </View>

      <Pressable style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveText}>Save & Continue</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#fff",
    flexGrow: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 15,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 8,
  },
  optionButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    marginRight: 8,
    marginBottom: 8,
  },
  optionSelected: {
    backgroundColor: "#4CAF50",
    borderColor: "#388E3C",
  },
  optionText: {
    color: "#333",
  },
  optionTextSelected: {
    color: "#fff",
    fontWeight: "600",
  },
  saveButton: {
    marginTop: 25,
    backgroundColor: "#4CAF50",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  saveText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
