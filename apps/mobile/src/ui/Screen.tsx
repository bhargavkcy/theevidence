/**
 * The frame every native screen sits in: safe areas, the Paper & Ink canvas, keyboard
 * avoidance, and a readable column. Layout follows the shared breakpoints — phones use the
 * full width; tablets and large windows centre a column no wider than a phone's comfortable
 * reading measure (the same tiers the web stylesheet uses).
 */

import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BREAKPOINTS } from '@evidence/config';
import { useAppearance } from '@/theme/AppearanceProvider';
import { SPACE } from './tokens';

export type LayoutTier = 'mobile' | 'tablet' | 'desktop';

export function layoutTier(width: number): LayoutTier {
  if (width <= BREAKPOINTS.mobileMax) return 'mobile';
  if (width <= BREAKPOINTS.tabletMax) return 'tablet';
  return 'desktop';
}

const COLUMN_MAX: Record<LayoutTier, number | undefined> = {
  mobile: undefined,
  tablet: BREAKPOINTS.mobileMax,
  desktop: BREAKPOINTS.mobileMax,
};

const GUTTER: Record<LayoutTier, number> = {
  mobile: SPACE.md,
  tablet: SPACE.lg,
  desktop: SPACE.xl,
};

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const { palette } = useAppearance();
  const tier = layoutTier(useWindowDimensions().width);
  const column = (
    <View style={[styles.column, { maxWidth: COLUMN_MAX[tier], paddingHorizontal: GUTTER[tier] }]}>
      {children}
    </View>
  );
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: palette.canvas }]}
    >
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            {column}
          </ScrollView>
        ) : (
          column
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { flexGrow: 1, paddingVertical: SPACE.lg },
  column: { width: '100%', alignSelf: 'center', gap: SPACE.md },
});
