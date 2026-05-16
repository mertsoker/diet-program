import { useEffect } from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { getUserProfile } from "./utils/profile";

export default function EntryScreen() {
  const router = useRouter();

  useEffect(() => {
    const checkProfile = async () => {
      const profile = await getUserProfile();

      if (profile) {
        router.replace("/(tabs)");
      } else {
        router.replace("/onboarding");
      }
    };

    checkProfile();
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" />
      <Text style={styles.text}>Loading your profile...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  text: {
    marginTop: 10,
    fontSize: 14,
    color: "#555",
  },
});
