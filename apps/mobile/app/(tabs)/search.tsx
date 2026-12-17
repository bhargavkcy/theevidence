import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useWebShell } from '@/features/web-shell/WebShellProvider';

/**
 * Search lives inside the web app on the Home tab (the tab press is intercepted in the tabs
 * layout). This route only exists for deep links like evidence://search: it opens search on
 * Home and steps aside.
 */
export default function SearchTab() {
  const shell = useWebShell();
  useEffect(() => {
    shell.send({ type: 'NAVIGATE', payload: { route: 'search' } });
  }, [shell]);
  return <Redirect href="/" />;
}
