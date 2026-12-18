import { AuthForm } from '@/features/auth/components/AuthForm';

export const metadata = { title: 'Create your account · Mira' };

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
