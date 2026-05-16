import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "FOOD_MEMORY";

export type FoodMap = {
  [key: string]: number;
};

// Bellekten yemek listesini al
export const getFoodMemory = async (): Promise<FoodMap> => {
  const data = await AsyncStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : {};
};

// Belleğe yemek listesini kaydet
export const saveFoodMemory = async (foodMap: FoodMap) => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(foodMap));
};

// Yeni yemek/besin ekle
export const addFoodToMemory = async (food: string, calories: number) => {
  const key = food.trim().toLowerCase();
  if (!key) return;

  const memory = await getFoodMemory();
  memory[key] = calories;
  await saveFoodMemory(memory);
};

// Yemek ara (varsa kaloriyi bul)
export const findFoodCalories = async (food: string): Promise<number | null> => {
  const key = food.trim().toLowerCase();
  if (!key) return null;

  const memory = await getFoodMemory();
  if (Object.prototype.hasOwnProperty.call(memory, key)) {
    return memory[key];
  }
  return null;
};

// Uygulama için bazı default yemekler
export const initDefaultFoods = async () => {
  const defaults: FoodMap = {
 // --- 10 PROTEİN KAYNAĞI (100'er gr için) ---
    "egg": 80,              
    "chicken breast": 165,  
    "beef": 250,             
    "salmon": 208,           
    "yogurt": 60,            
    "lentils": 116,          
    "turkey": 135,           
    "cottage cheese": 98,    
    "almonds": 576,

    // --- 10 KARBONHİDRAT KAYNAĞI (100 gr için) ---
    "oats": 389,             
    "brown rice": 111,      
    "white rice": 130,       
    "pasta": 131,            
    "walnuts": 654,         
    "potato": 77,            
    "sweet potato": 86,      
    "whole wheat bread": 250,
    "almond": 576,  
    "corn": 86,     
    
    // --- 10 VİTAMİN/MİNERAL (SEBZE-MEYVE) ---
    "broccoli": 34,          
    "spinach": 23,           
    "apple": 52,              
    "avocado": 160,          
    "orange": 47,            
    "carrot": 41,           
    "blueberries": 57,       
    "cucumber": 15,          
    "tomato": 18,            
    "banana": 89, 
    "strawberries": 32,
    
    // --- 10 SAĞLIKLI YAĞ KAYNAĞI ---
    "olive oil": 884,
    "butter": 717,
    "coconut oil": 862,
    "mayonnaise": 680,
    "tahini": 595,
    "chia seeds": 486,
    "pumpkin seeds": 559,
    "flaxseed": 534,
    "cashews": 553,
    "pesto sauce": 450,

    // --- 10 (100ml) İÇECEK  ---
   "water": 0,
   "black coffee": 2,
   "latte": 120,
   "cappuccino": 90,
   "orange juice": 45,        
   "coke": 42,                
   "ayran": 35,               
   "tea": 1,                  
   "green tea": 0,
   "smoothie": 150,

  };

  const existing = await getFoodMemory();
  const merged = { ...defaults, ...existing }; // Kullanıcının kendi eklediklerini korur

  await saveFoodMemory(merged);
};
