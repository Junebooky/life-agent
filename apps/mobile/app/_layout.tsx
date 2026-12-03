import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GlassPreferenceProvider, tokens } from '@life/design-system';
import { MotionPreferenceProvider } from '@life/motion';
import { LifeSessionProvider, useLifeSession } from '../src/LifeSession';
function AppStack() {
  const { opaqueGlass } = useLifeSession();
  return (
    <GlassPreferenceProvider opaque={opaqueGlass}>
      <StatusBar style="dark"/>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: tokens.color.canvas } }}/>
    </GlassPreferenceProvider>
  );
}

export default function RootLayout() {
  return <SafeAreaProvider><MotionPreferenceProvider><LifeSessionProvider><AppStack/></LifeSessionProvider></MotionPreferenceProvider></SafeAreaProvider>;
}
