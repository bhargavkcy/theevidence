/**
 * The native tab bar, built from MOBILE_TABS in @evidence/config.
 *
 * Home and Search are two views of the same web page, so there is ONE web view (on the Home
 * tab): pressing Search shows the web app's search in place instead of loading a second copy
 * of the app. Keep and Settings are fully native screens.
 */

import type { ComponentProps } from 'react';
import { Tabs } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { MOBILE_TABS, type TabKey } from '@evidence/config';
import { useWebShell } from '@/features/web-shell/WebShellProvider';
import { useAppearance } from '@/theme/AppearanceProvider';

const ROUTE_NAME = {
  home: 'index',
  search: 'search',
  keep: 'keep',
  settings: 'settings',
} as const satisfies Record<TabKey, string>;

const ICON: Record<TabKey, ComponentProps<typeof Feather>['name']> = {
  home: 'home',
  search: 'search',
  keep: 'plus-circle',
  settings: 'settings',
};

export default function TabsLayout() {
  const { palette } = useAppearance();
  const shell = useWebShell();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.ink,
        tabBarInactiveTintColor: palette.ink3,
        tabBarStyle: { backgroundColor: palette.bg, borderTopColor: palette.line },
        sceneStyle: { backgroundColor: palette.canvas },
      }}
    >
      {MOBILE_TABS.map((tab) => (
        <Tabs.Screen
          key={tab.key}
          name={ROUTE_NAME[tab.key]}
          options={{
            title: tab.label,
            tabBarAccessibilityLabel: tab.label,
            tabBarIcon: ({ focused, size }) => (
              <Feather
                name={ICON[tab.key]}
                color={focused ? palette.ink : palette.ink3}
                size={size}
              />
            ),
          }}
          listeners={({ navigation }) => ({
            tabPress: (event) => {
              if (tab.key === 'home') {
                // Home again: close whatever the page has open.
                shell.send({ type: 'NAVIGATE', payload: { route: 'home' } });
              } else if (tab.key === 'search') {
                event.preventDefault();
                shell.send({ type: 'NAVIGATE', payload: { route: 'search' } });
                navigation.navigate(ROUTE_NAME.home);
              }
            },
          })}
        />
      ))}
    </Tabs>
  );
}
