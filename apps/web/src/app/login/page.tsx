import { AuthForm } from '@/features/auth/components/AuthForm';

export const metadata = { title: 'Sign in · Myraa' };

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
