import 'react-native-web';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#FAF8F4' },
          headerTintColor: '#1A1A1A',
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: '#FAF8F4' },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'The DL Gallery' }} />
        <Stack.Screen name="playlists/[slug]" options={{ title: 'Playlist' }} />
        <Stack.Screen name="summaries/[slug]" options={{ title: 'Summary' }} />
      </Stack>
    </>
  );
}
