import { ShellLoader } from '@/features/evidence/ShellLoader';

/** Help: the Evidence shell with the Help overlay open (deep link for the app's WebView). */
export default function HelpPage() {
  return <ShellLoader overlay="help" />;
}
