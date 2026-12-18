/**
 * Native sign-in and sign-up. Signing in natively (not inside the web view) is what makes the
 * session cookie land in the shared cookie store on iOS, so the web view is signed in too.
 * The password is sent once, over the API, and never stored or passed to the page.
 */

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Link } from 'expo-router';
import { APP_CONFIG } from '@evidence/config';
import { LoginSchema, RegisterSchema } from '@evidence/validation';
import { useSession } from '@/features/session/SessionProvider';
import { api } from '@/lib/api';
import { plainMessage } from '@evidence/api-client';
import { Body, Button, Field, Notice, Screen, Title } from '@/ui';
import { SPACE } from '@/ui/tokens';

export function AuthScreen({ mode }: { mode: 'login' | 'register' }) {
  const { signedIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const submit = async () => {
    if (busy) return;
    setProblem(null);
    // Validate (and normalize: trimmed, lower-case email) before anything leaves the phone.
    const request =
      mode === 'login'
        ? (() => {
            const parsed = LoginSchema.safeParse({ email, password });
            return parsed.success ? () => api.auth.login(parsed.data) : parsed.error;
          })()
        : (() => {
            const parsed = RegisterSchema.safeParse({ email, password, name, username });
            return parsed.success ? () => api.auth.register(parsed.data) : parsed.error;
          })();
    if (typeof request !== 'function') {
      setProblem(request.issues[0]?.message ?? 'Please check the details above.');
      return;
    }
    setBusy(true);
    const result = await request();
    setBusy(false);
    if (result.ok) signedIn(result.data);
    else setProblem(plainMessage(result));
  };

  return (
    <Screen>
      <View style={styles.intro}>
        <Title>{mode === 'login' ? 'Welcome back' : 'Make your private place'}</Title>
        <Body muted>{APP_CONFIG.tagline}</Body>
      </View>

      {mode === 'register' && (
        <>
          <Field
            label="What should we call you?"
            value={name}
            onChangeText={setName}
            autoComplete="name"
            textContentType="name"
            maxLength={80}
          />
          <Field
            label="Username"
            placeholder="letters, numbers, dots or underscores"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username-new"
            textContentType="username"
            maxLength={30}
          />
        </>
      )}
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        textContentType={mode === 'login' ? 'password' : 'newPassword'}
        onSubmitEditing={submit}
      />

      {problem && <Notice tone="error" text={problem} />}
      <Button
        label={mode === 'login' ? 'Sign in' : 'Create my account'}
        onPress={submit}
        busy={busy}
      />

      <Link href={mode === 'login' ? '/register' : '/login'} replace style={styles.switch}>
        <Body muted>
          {mode === 'login' ? 'New here? Make an account' : 'Already have an account? Sign in'}
        </Body>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: SPACE.sm, marginTop: SPACE.xl, marginBottom: SPACE.md },
  switch: { alignSelf: 'center', paddingVertical: SPACE.md },
});
