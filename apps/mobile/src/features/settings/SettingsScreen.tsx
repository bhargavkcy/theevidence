/**
 * Native Settings, with the profile at the top. Things that belong to the web app (slideshow
 * pace, PIN lock, export, erase) stay in its own settings panel, opened from here, so there is
 * exactly one place to change each of them.
 */

import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import type { Appearance, BridgeRoute } from '@evidence/bridge';
import { useSession, useUser } from '@/features/session/SessionProvider';
import { useWebShell } from '@/features/web-shell/WebShellProvider';
import { useAppearance } from '@/theme/AppearanceProvider';
import { Body, Button, Card, Label, Screen, Title } from '@/ui';
import { FONT, RADIUS, SIZE, SPACE, TOUCH } from '@/ui/tokens';

const APPEARANCES: readonly { value: Appearance; label: string }[] = [
  { value: 'system', label: 'Auto' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

type PermissionState = 'unknown' | 'granted' | 'denied' | 'undetermined';

export function SettingsScreen() {
  const user = useUser();
  const { signOut } = useSession();
  const shell = useWebShell();
  const { appearance, setAppearance, palette } = useAppearance();
  const [notifications, setNotifications] = useState<PermissionState>('unknown');
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    void Notifications.getPermissionsAsync().then((p) => setNotifications(p.status));
  }, []);

  const chooseAppearance = useCallback(
    (next: Appearance) => {
      setAppearance(next);
      shell.send({ type: 'THEME_CHANGED', payload: { appearance: next } });
    },
    [setAppearance, shell],
  );

  const openWeb = useCallback(
    (route: BridgeRoute) => {
      shell.send({ type: 'NAVIGATE', payload: { route } });
      router.navigate('/');
    },
    [shell],
  );

  const askNotifications = useCallback(async () => {
    const result = await Notifications.requestPermissionsAsync();
    setNotifications(result.status);
  }, []);

  const confirmSignOut = useCallback(() => {
    Alert.alert(
      'Sign out?',
      'Everything stays safe in your account. You can sign back in any time.',
      [
        { text: 'Stay', style: 'cancel' },
        {
          text: 'Sign out',
          style: 'destructive',
          onPress: () => {
            setSigningOut(true);
            // Once the server confirms, tell the page to drop private content before it closes.
            void signOut(() => shell.send({ type: 'LOGOUT', payload: {} })).then((ended) => {
              if (ended) return;
              setSigningOut(false);
              Alert.alert('Couldn’t sign out', 'Check your connection, then try again.');
            });
          },
        },
      ],
    );
  }, [shell, signOut]);

  return (
    <Screen>
      <Title>Settings</Title>

      <Card>
        <Label>Signed in as</Label>
        <Body>{user?.displayName ?? ''}</Body>
        <Body muted>{user?.email ?? ''}</Body>
      </Card>

      <Card>
        <Label>Appearance</Label>
        <View
          accessibilityRole="radiogroup"
          style={[styles.segment, { borderColor: palette.line2 }]}
        >
          {APPEARANCES.map((option) => {
            const on = option.value === appearance;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => chooseAppearance(option.value)}
                style={[styles.segmentItem, on && { backgroundColor: palette.primary }]}
              >
                <Text style={[styles.segmentText, { color: on ? palette.onPrimary : palette.ink }]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card>
        <Label>Notifications</Label>
        <Body muted>
          {notifications === 'granted'
            ? 'Allowed. The Evidence never nags: nothing is sent unless you set it up.'
            : 'Off. The Evidence works fully without them.'}
        </Body>
        {notifications === 'undetermined' && (
          <Button tone="quiet" label="Allow notifications" onPress={askNotifications} />
        )}
      </Card>

      <Card>
        <Label>More</Label>
        <Button
          tone="quiet"
          label="Slideshow, lock and your data"
          onPress={() => openWeb('settings')}
        />
        <Button tone="quiet" label="Need to talk to someone?" onPress={() => openWeb('help')} />
      </Card>

      <Button tone="danger" label="Sign out" onPress={confirmSignOut} busy={signingOut} />

      <Text style={[styles.version, { color: palette.ink3 }]}>
        The Evidence · v{Constants.expoConfig?.version ?? '0.0.0'}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  segment: { flexDirection: 'row', borderWidth: 1, borderRadius: RADIUS.pill, overflow: 'hidden' },
  segmentItem: { flex: 1, minHeight: TOUCH, alignItems: 'center', justifyContent: 'center' },
  segmentText: { fontFamily: FONT.ui, fontSize: SIZE.sm, fontWeight: '600' },
  version: { fontFamily: FONT.ui, fontSize: SIZE.xs, textAlign: 'center', marginTop: SPACE.lg },
});
