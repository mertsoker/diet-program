import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs>
      {/* Ana ekran */}
      <Tabs.Screen
        name="index"
        options={{ title: "Home" }}
      />

      {/* İstatistik ekranı */}
      <Tabs.Screen
        name="stats"
        options={{ title: "Stats" }}
      />

      {/* Bu sayfalar tab barda görünmesin */}
      <Tabs.Screen name="add-meal" options={{ href: null }} />
      <Tabs.Screen name="edit-meal" options={{ href: null }} />
      <Tabs.Screen name="modal" options={{ href: null }} />
    </Tabs>
  );
}
