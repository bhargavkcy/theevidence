import { ShellLoader } from '@/features/evidence/ShellLoader';

/** Settings: the app shell with the Settings overlay open (deep link for the app's WebView). */
export default function SettingsPage() {
  return <ShellLoader overlay="settings" />;
}
