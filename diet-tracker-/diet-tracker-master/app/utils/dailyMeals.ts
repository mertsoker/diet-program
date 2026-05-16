import AsyncStorage from "@react-native-async-storage/async-storage";

// Haftalık verileri çekmek için fonksiyon
export const getWeeklyMeals = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem("@meals");
    const allMeals = jsonValue != null ? JSON.parse(jsonValue) : [];
    
    // Son 7 günü filtrele
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    return allMeals.filter((meal: any) => new Date(meal.date) >= last7Days);
  } catch (e) {
    return [];
  }
};
export type Meal = {
  name: string;
  calories: number;
  type: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  date: string;
};

const STORAGE_KEY = "DAILY_MEALS";

// Bugünün tarihini al (2025-05-05 gibi)
const getToday = () => {
  return new Date().toISOString().split("T")[0];
};

// Bugünkü yemekleri getir
export const getTodayMeals = async (): Promise<Meal[]> => {
  const today = getToday();
  const data = await AsyncStorage.getItem(today);
  return data ? JSON.parse(data) : [];
};

// Bugüne yeni yemek ekle
export const addMealForToday = async (meal: Meal) => {
  const today = getToday();
  const current = await getTodayMeals();

  const updated = [...current, meal];
  await AsyncStorage.setItem(today, JSON.stringify(updated));
};

// Bugün tüketilen bir besini sil
export const deleteMeal = async (index: number) => {
  const today = getToday(); // Silme yaparken de bugünün tarihini kullanmalıyız
  const meals = await getTodayMeals();
  
  // Seçilen index dışındaki yemekleri filtrele
  const updatedMeals = meals.filter((_, i) => i !== index);
  
  // Güncel listeyi kaydet
  await AsyncStorage.setItem(today, JSON.stringify(updatedMeals));
  return updatedMeals;
};