import { AuthForm } from '@/features/auth/components/AuthForm';

export const metadata = { title: 'Create your account · The Evidence' };

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
