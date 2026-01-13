import { AuthLayout, OTPForm } from '@/components/features/auth';

interface VerifyPageProps {
  searchParams: Promise<{ email?: string }>;
}

export default async function VerifyPage({ searchParams }: VerifyPageProps) {
  const { email } = await searchParams;

  return (
    <AuthLayout>
      <OTPForm email={email} />
    </AuthLayout>
  );
}
