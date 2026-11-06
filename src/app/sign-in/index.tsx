import { Redirect } from 'expo-router';

import { EmailSignInScreen } from '@/features/auth/screens/EmailSignInScreen';
import { useSession } from '@/features/auth/SessionProvider';

export default function SignInIndex() {
  const { pendingEmail } = useSession();
  if (pendingEmail) return <Redirect href="/sign-in/profile" />;
  return <EmailSignInScreen />;
}
