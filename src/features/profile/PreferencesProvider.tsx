import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { DEFAULT_USER_PREFERENCES, type Result, type UserPreferences } from '@/domain';
import { useCurrentUser } from '@/features/auth/SessionProvider';
import { useServices } from '@/infrastructure/services/ServicesProvider';

interface PreferencesContextValue {
  readonly preferences: UserPreferences;
  update(patch: Partial<UserPreferences>): Promise<Result<UserPreferences>>;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { profiles } = useServices();
  const user = useCurrentUser();
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_USER_PREFERENCES);

  useEffect(() => {
    let active = true;
    profiles.getPreferences(user.id).then((result) => {
      if (active && result.ok) setPreferences(result.value);
    });
    return () => {
      active = false;
    };
  }, [profiles, user.id]);

  const update = useCallback(
    async (patch: Partial<UserPreferences>) => {
      const result = await profiles.updatePreferences(user.id, patch);
      if (result.ok) setPreferences(result.value);
      return result;
    },
    [profiles, user.id],
  );

  const value = useMemo(() => ({ preferences, update }), [preferences, update]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences deve ser usado dentro de <PreferencesProvider>.');
  return context;
}
