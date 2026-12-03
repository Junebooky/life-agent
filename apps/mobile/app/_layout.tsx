import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { tokens } from '@life/design-system';
import { LifeSessionProvider } from '../src/LifeSession';
export default function RootLayout() {
  return <SafeAreaProvider><LifeSessionProvider><StatusBar style="dark"/><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: tokens.color.canvas } }}/></LifeSessionProvider></SafeAreaProvider>;
}
