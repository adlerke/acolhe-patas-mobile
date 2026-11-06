import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { DemoSignInInput, EmailAuthState, RegistrationInput, Result, Session, User } from '@/domain';
import { useServices } from '@/infrastructure/services/ServicesProvider';
import { LEGAL_DOCUMENT_VERSION } from '@/shared/legal';

interface SessionContextValue {
  readonly ready: boolean;
  readonly session: Session | null;
  readonly onboardingCompleted: boolean;
  /** E-mail autenticado aguardando nome e foto. */
  readonly pendingEmail: string | null;
  completeOnboarding(): Promise<void>;
  signInWithEmail(email: string, password: string): Promise<Result<EmailAuthState>>;
  signUpWithEmail(email: string, password: string): Promise<Result<EmailAuthState>>;
  completeRegistration(input: RegistrationInput): Promise<Result<Session>>;
  sendPasswordReset(email: string): Promise<Result<void>>;
  signInDemo(input: DemoSignInInput): Promise<Result<Session>>;
  signOut(): Promise<Result<void>>;
  deleteAccount(): Promise<Result<void>>;
  replaceUser(user: User): void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

function applyAuthState(
  result: Result<EmailAuthState>,
  setSession: (session: Session | null) => void,
  setPendingEmail: (email: string | null) => void,
): Result<EmailAuthState> {
  if (result.ok) {
    if (result.value.status === 'ready') {
      setSession(result.value.session);
      setPendingEmail(null);
    } else {
      setSession(null);
      setPendingEmail(result.value.email);
    }
  }
  return result;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const { auth, onboarding, profiles } = useServices();
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      auth.getCurrentSession(),
      onboarding.isCompleted().catch(() => false),
      auth.getPendingEmail(),
    ])
      .then(([current, completed, pending]) => {
        if (!active) return;
        setSession(current.ok ? current.value : null);
        setOnboardingCompleted(completed || (current.ok && current.value !== null));
        setPendingEmail(pending.ok ? pending.value : null);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [auth, onboarding]);

  const completeOnboarding = useCallback(async () => {
    await onboarding.markCompleted().catch(() => undefined);
    setOnboardingCompleted(true);
  }, [onboarding]);

  const rememberAcceptance = useCallback(
    (userId: string) => {
      void profiles.recordLegalAcceptance(userId, LEGAL_DOCUMENT_VERSION, new Date().toISOString());
    },
    [profiles],
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const result = applyAuthState(await auth.signInWithEmail(email, password), setSession, setPendingEmail);
      if (result.ok && result.value.status === 'ready') rememberAcceptance(result.value.session.user.id);
      return result;
    },
    [auth, rememberAcceptance],
  );

  const signUpWithEmail = useCallback(
    async (email: string, password: string) =>
      applyAuthState(await auth.signUpWithEmail(email, password), setSession, setPendingEmail),
    [auth],
  );

  const completeRegistration = useCallback(
    async (input: RegistrationInput) => {
      const result = await auth.completeRegistration(input);
      if (result.ok) {
        setSession(result.value);
        setPendingEmail(null);
        rememberAcceptance(result.value.user.id);
      }
      return result;
    },
    [auth, rememberAcceptance],
  );

  const sendPasswordReset = useCallback(
    async (email: string) => auth.sendPasswordReset(email),
    [auth],
  );

  const signInDemo = useCallback(
    async (input: DemoSignInInput) => {
      const result = await auth.signInDemo(input);
      if (result.ok) {
        setSession(result.value);
        setPendingEmail(null);
      }
      return result;
    },
    [auth],
  );

  const deleteAccount = useCallback(async () => {
    const result = await auth.deleteAccount();
    if (result.ok) {
      setSession(null);
      setPendingEmail(null);
    }
    return result;
  }, [auth]);

  const signOut = useCallback(async () => {
    const result = await auth.signOut();
    if (result.ok) {
      setSession(null);
      setPendingEmail(null);
    }
    return result;
  }, [auth]);

  const replaceUser = useCallback((user: User) => {
    setSession((current) => (current ? { ...current, user } : current));
  }, []);

  const value = useMemo(
    () => ({
      ready,
      session,
      onboardingCompleted,
      pendingEmail,
      completeOnboarding,
      signInWithEmail,
      signUpWithEmail,
      completeRegistration,
      sendPasswordReset,
      signInDemo,
      signOut,
      deleteAccount,
      replaceUser,
    }),
    [
      ready,
      session,
      onboardingCompleted,
      pendingEmail,
      completeOnboarding,
      signInWithEmail,
      signUpWithEmail,
      completeRegistration,
      sendPasswordReset,
      signInDemo,
      signOut,
      deleteAccount,
      replaceUser,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession deve ser usado dentro de <SessionProvider>.');
  return context;
}

/** Para telas autenticadas: garante que existe um usuário. */
export function useCurrentUser(): User {
  const { session } = useSession();
  if (!session) throw new Error('Nenhuma sessão ativa.');
  return session.user;
}
