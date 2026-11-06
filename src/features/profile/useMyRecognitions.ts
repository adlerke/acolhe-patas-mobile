import { useEffect, useState } from 'react';

import type { Recognition } from '@/domain';
import { useSession } from '@/features/auth/SessionProvider';
import { useServices } from '@/infrastructure/services/ServicesProvider';

export function useMyRecognitions() {
  const { session } = useSession();
  const services = useServices();
  const [items, setItems] = useState<readonly Recognition[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const userId = session?.user.id;
    if (!userId) {
      setItems([]);
      return;
    }
    let active = true;
    void services.recognitions.listMine(userId).then((result) => {
      if (!active) return;
      if (!result.ok) {
        setError(result.error.message);
        setItems([]);
        return;
      }
      setItems(result.value);
    });
    return () => {
      active = false;
    };
  }, [services.recognitions, session?.user.id]);

  return { items, error };
}
