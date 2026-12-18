/**
 * Mira's own tab bar (Home, Spaces, Post, Moments, Journey) lives in the web page, exactly as
 * designed, so the native tab bar is hidden. Home holds the one web view; the search route only
 * exists for deep links like evidence://search.
 */

import { Tabs } from 'expo-router';
import { useAppearance } from '@/theme/AppearanceProvider';

export default function TabsLayout() {
  const { palette } = useAppearance();
  return (
    <Tabs
      tabBar={() => null}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: palette.canvas } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="search" />
    </Tabs>
  );
}
