import { zodResolver } from '@hookform/resolvers/zod';
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';

import {
  EMPTY_REGISTRATION,
  REGISTRATION_STEP_FIELDS,
  registrationSchema,
  type RegistrationFormValues,
} from '@/domain';

export type RegistrationStep = keyof typeof REGISTRATION_STEP_FIELDS;

interface RegistrationDraftValue {
  readonly form: UseFormReturn<RegistrationFormValues>;
  /** Valida apenas os campos da etapa e retorna se é possível avançar. */
  validateStep(step: RegistrationStep): Promise<boolean>;
  hasProgress(): boolean;
  discard(): void;
}

const RegistrationDraftContext = createContext<RegistrationDraftValue | null>(null);

/**
 * Mantém o rascunho do cadastro enquanto o app está aberto, preservando os
 * dados entre etapas, ao voltar e após falhas de gravação.
 */
export function RegistrationDraftProvider({ children }: { children: ReactNode }) {
  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: EMPTY_REGISTRATION,
    mode: 'onTouched',
  });

  useEffect(() => {
    // Revalida só campos que já falharam, para o aviso do rodapé acompanhar a correção.
    // eslint-disable-next-line react-hooks/incompatible-library -- form.watch não é memoizável
    const { unsubscribe } = form.watch((_values, { name }) => {
      const field = name?.split('.')[0] as keyof RegistrationFormValues | undefined;
      if (field && form.getFieldState(field).error) void form.trigger(field);
    });
    return unsubscribe;
  }, [form]);

  const validateStep = useCallback(
    (step: RegistrationStep) => form.trigger([...REGISTRATION_STEP_FIELDS[step]], { shouldFocus: true }),
    [form],
  );

  const hasProgress = useCallback(() => {
    const v = form.getValues();
    return (
      v.photo !== null ||
      v.species !== null ||
      v.colors.length > 0 ||
      v.location !== null ||
      v.condition !== null ||
      v.description.trim().length > 0
    );
  }, [form]);

  const discard = useCallback(() => form.reset(EMPTY_REGISTRATION), [form]);

  const value = useMemo(() => ({ form, validateStep, hasProgress, discard }), [form, validateStep, hasProgress, discard]);
  return <RegistrationDraftContext.Provider value={value}>{children}</RegistrationDraftContext.Provider>;
}

export function useRegistrationDraft(): RegistrationDraftValue {
  const context = useContext(RegistrationDraftContext);
  if (!context) throw new Error('useRegistrationDraft deve ser usado dentro de <RegistrationDraftProvider>.');
  return context;
}
