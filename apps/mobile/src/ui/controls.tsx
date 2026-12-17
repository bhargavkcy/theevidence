/**
 * Small native building blocks in the Paper & Ink style: ink text on warm paper, colour only
 * in small accents, every tap target at least 44pt.
 */

import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { useAppearance } from '@/theme/AppearanceProvider';
import { FONT, RADIUS, SIZE, SPACE, TOUCH } from './tokens';

export function Title({ children }: { children: ReactNode }) {
  const { palette } = useAppearance();
  return (
    <Text accessibilityRole="header" style={[styles.title, { color: palette.ink }]}>
      {children}
    </Text>
  );
}

export function Body({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  const { palette } = useAppearance();
  return (
    <Text style={[styles.body, { color: muted ? palette.ink2 : palette.ink }]}>{children}</Text>
  );
}

export function Label({ children }: { children: ReactNode }) {
  const { palette } = useAppearance();
  return <Text style={[styles.label, { color: palette.ink3 }]}>{children}</Text>;
}

export function Card({ children }: { children: ReactNode }) {
  const { palette } = useAppearance();
  return (
    <View style={[styles.card, { backgroundColor: palette.bg, borderColor: palette.line }]}>
      {children}
    </View>
  );
}

type ButtonTone = 'primary' | 'quiet' | 'danger';

export function Button({
  label,
  onPress,
  tone = 'primary',
  busy = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  tone?: ButtonTone;
  busy?: boolean;
  disabled?: boolean;
}) {
  const { palette } = useAppearance();
  const inactive = disabled || busy;
  const fill = tone === 'primary' ? palette.primary : 'transparent';
  const ink =
    tone === 'primary' ? palette.onPrimary : tone === 'danger' ? palette.danger : palette.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: fill, borderColor: tone === 'primary' ? fill : palette.line2 },
        (pressed || inactive) && styles.dim,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={ink} />
      ) : (
        <Text style={[styles.buttonText, { color: ink }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function Field({ label, ...input }: TextInputProps & { label: string }) {
  const { palette } = useAppearance();
  return (
    <View style={styles.field}>
      <Label>{label}</Label>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={palette.ink3}
        {...input}
        style={[
          styles.input,
          input.multiline && styles.multiline,
          { color: palette.ink, backgroundColor: palette.bg, borderColor: palette.line2 },
        ]}
      />
    </View>
  );
}

/** A calm, non-alarming message line (errors included — no red walls of text). */
export function Notice({ text, tone = 'info' }: { text: string; tone?: 'info' | 'error' }) {
  const { palette } = useAppearance();
  return (
    <Text
      accessibilityLiveRegion="polite"
      style={[styles.notice, { color: tone === 'error' ? palette.danger : palette.ink2 }]}
    >
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: FONT.display, fontSize: SIZE.xxl, lineHeight: SIZE.xxl * 1.2 },
  body: { fontFamily: FONT.ui, fontSize: SIZE.base, lineHeight: SIZE.base * 1.5 },
  label: { fontFamily: FONT.ui, fontSize: SIZE.sm, letterSpacing: 0.2 },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: RADIUS.md,
    padding: SPACE.md,
    gap: SPACE.sm,
  },
  button: {
    minHeight: TOUCH,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: SPACE.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontFamily: FONT.ui, fontSize: SIZE.base, fontWeight: '600' },
  dim: { opacity: 0.6 },
  field: { gap: SPACE.xs },
  input: {
    minHeight: TOUCH,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    fontFamily: FONT.ui,
    fontSize: SIZE.base,
  },
  multiline: { minHeight: 140, textAlignVertical: 'top' },
  notice: { fontFamily: FONT.ui, fontSize: SIZE.sm, lineHeight: SIZE.sm * 1.5 },
});
