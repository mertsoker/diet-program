export type Gender = "male" | "female";
export type ActivityLevel = "Low" | "Medium" | "High";

export type UserProfile = {
  name: string;
  gender: Gender;
  age: number;
  height: number; // cm
  weight: number; // kg
  activity: ActivityLevel;
  dailyCalories: number;
  dailyWater: number;
  theme: 'light' | 'dark';
};

// Mifflin–St Jeor formula + activity
export const calculateDailyCalories = (profile: Omit<UserProfile, 'dailyCalories' | 'dailyWater'>): number => {
  const { gender, age, height, weight, activity } = profile;

  let bmr = 10 * weight + 6.25 * height - 5 * age;

  if (gender === "male") {
    bmr += 5;
  } else {
    bmr -= 161;
  }

  // Senin aktivite seviyelerini daha net katsayılara bağladık
  let factor = 1.2; // Low
  if (activity === "Medium") factor = 1.55;
  if (activity === "High") factor = 1.9;

  return Math.round(bmr * factor);
};

// Günlük su (litre) = kilo * 0.033
export const calculateDailyWaterLiters = (weightKg: number): number => {
  return +(weightKg * 0.033).toFixed(2);
};