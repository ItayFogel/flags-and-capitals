import { Tabs } from 'expo-router';
import { Colors } from '../../src/constants/colors';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.gray400,
        tabBarStyle: { borderTopWidth: 1, borderTopColor: Colors.gray200, height: 60 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{ title: 'משחקים', tabBarIcon: ({ color }) => <TabIcon icon="🎮" color={color} /> }}
      />
      <Tabs.Screen
        name="progress"
        options={{ title: 'התקדמות', tabBarIcon: ({ color }) => <TabIcon icon="📊" color={color} /> }}
      />
    </Tabs>
  );
}

function TabIcon({ icon }: { icon: string; color: string }) {
  const { Text } = require('react-native');
  return <Text style={{ fontSize: 24 }}>{icon}</Text>;
}
