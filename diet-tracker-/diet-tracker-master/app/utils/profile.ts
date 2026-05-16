import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserProfile } from "./healthCalculator";

const PROFILE_KEY = "USER_PROFILE";

export const saveUserProfile = async (profile: UserProfile) => {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
};

export const getUserProfile = async (): Promise<UserProfile | null> => {
  const data = await AsyncStorage.getItem(PROFILE_KEY);
  return data ? (JSON.parse(data) as UserProfile) : null;
};

export const clearUserProfile = async () => {
  await AsyncStorage.removeItem(PROFILE_KEY);
};
