/**
 * Root of the app. Order of concerns:
 *   1. Configuration present?   — otherwise a setup screen explains what to fill in.
 *   2. Who is signed in?        — asked once on launch (SessionProvider).
 *   3. Signed in → tabs; signed out → sign-in screens (Stack.Protected guards).
 */

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { WEB_ORIGIN } from '@/config/env';
import { SessionProvider, useSession } from '@/features/session/SessionProvider';
import { WebShellProvider } from '@/features/web-shell/WebShellProvider';
import { AppearanceProvider, useAppearance } from '@/theme/AppearanceProvider';
import { Body, Button, Screen, Title } from '@/ui';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      {WEB_ORIGIN.ok ? (
        <SessionProvider>
          <SignedInGate />
        </SessionProvider>
      ) : (
        <AppearanceProvider signedIn={false}>
          <Screen>
            <Title>Almost ready</Title>
            <Body>The app doesn’t know where The Evidence lives yet.</Body>
            <Body muted>{WEB_ORIGIN.problem}</Body>
          </Screen>
        </AppearanceProvider>
      )}
    </SafeAreaProvider>
  );
}

function SignedInGate() {
  const { state } = useSession();
  const signedIn = state.status === 'signedIn';
  return (
    <AppearanceProvider signedIn={signedIn}>
      <WebShellProvider>
        <ThemedStatusBar />
        <Navigator signedIn={signedIn} />
      </WebShellProvider>
    </AppearanceProvider>
  );
}

function ThemedStatusBar() {
  const { scheme } = useAppearance();
  return <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />;
}

function Navigator({ signedIn }: { signedIn: boolean }) {
  const { state, retry } = useSession();
  const { palette } = useAppearance();

  if (state.status === 'checking') {
    return (
      <View style={[styles.center, { backgroundColor: palette.canvas }]}>
        <ActivityIndicator color={palette.ink2} accessibilityLabel="Opening The Evidence" />
      </View>
    );
  }
  if (state.status === 'offline') {
    return (
      <Screen>
        <Title>Can’t connect right now</Title>
        <Body muted>Nothing is lost — your evidence is safe. {state.message}</Body>
        <Button label="Try again" onPress={retry} />
      </Screen>
    );
  }
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.canvas } }}
    >
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack.Protected>
    </Stack>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
