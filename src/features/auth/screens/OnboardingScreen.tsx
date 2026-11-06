import { useRouter } from 'expo-router';

import { HowItWorksStories } from '../components/HowItWorksStories';
import { useSession } from '../SessionProvider';

/** Entrada do app, antes do login. */
export function OnboardingScreen() {
  const router = useRouter();
  const { completeOnboarding } = useSession();

  const start = async () => {
    await completeOnboarding();
    router.replace('/sign-in');
  };

  return <HowItWorksStories onDone={start} />;
}
