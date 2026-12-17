import { SafeAreaView } from 'react-native-safe-area-context';
import { WEB_ORIGIN } from '@/config/env';
import { WebShell } from '@/features/web-shell/WebShell';
import { useAppearance } from '@/theme/AppearanceProvider';

/** Home: the web app itself (feed, spaces, replay, search). */
export default function HomeTab() {
  const { palette } = useAppearance();
  if (!WEB_ORIGIN.ok) return null;
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{ flex: 1, backgroundColor: palette.canvas }}
    >
      <WebShell origin={WEB_ORIGIN.origin} path="/" />
    </SafeAreaView>
  );
}
