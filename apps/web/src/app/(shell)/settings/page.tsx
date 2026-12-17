import { ShellLoader } from '@/features/evidence/ShellLoader';

/** Settings: the Evidence shell with the Settings overlay open (deep link for the app's WebView). */
export default function SettingsPage() {
  return <ShellLoader overlay="settings" />;
}
