import { ShellLoader } from '@/features/evidence/ShellLoader';

/** Search: the app shell with the Search overlay open (deep link for the app's WebView). */
export default function SearchPage() {
  return <ShellLoader overlay="search" />;
}
