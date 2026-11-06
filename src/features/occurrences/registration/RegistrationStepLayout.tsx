import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { useFormState } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';

import { REGISTRATION_STEP_FIELDS } from '@/domain';
import { AppText, ConfirmDialog, Icon, ProgressSteps, Screen, ScreenHeader } from '@/shared/components';
import { colors, interaction, radii, spacing } from '@/shared/theme';

import { useRegistrationDraft, type RegistrationStep } from './RegistrationDraftProvider';

export const REGISTRATION_STEPS = ['Identificação', 'Localização', 'Condição', 'Revisão', 'Correspondências'] as const;

export interface RegistrationStepLayoutProps {
  readonly step: number;
  /** Campos validados nesta etapa; o primeiro erro aparece junto ao rodapé. */
  readonly validates?: RegistrationStep;
  readonly title: string;
  readonly subtitle?: string;
  readonly footer?: ReactNode;
  readonly children: ReactNode;
}

export function RegistrationStepLayout({ step, validates, title, subtitle, footer, children }: RegistrationStepLayoutProps) {
  const router = useRouter();
  const [confirmExit, setConfirmExit] = useState(false);

  return (
    <Screen
      keyboardAware
      header={
        <ScreenHeader
          right={
            <Pressable
              onPress={() => setConfirmExit(true)}
              accessibilityRole="button"
              accessibilityLabel="Sair do cadastro"
              hitSlop={interaction.hitSlop}
            >
              <AppText variant="label" color="primary">
                Sair
              </AppText>
            </Pressable>
          }
        />
      }
      footer={
        footer ? (
          <View style={styles.footer}>
            {validates ? <StepIssue step={validates} /> : null}
            {footer}
          </View>
        ) : undefined
      }
    >
      <ProgressSteps current={step} total={REGISTRATION_STEPS.length} label={REGISTRATION_STEPS[step - 1] ?? ''} />
      <AppText variant="screenTitle" accessibilityRole="header">
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="body" color="textSecondary" style={styles.subtitle}>
          {subtitle}
        </AppText>
      ) : null}
      {children}

      <ConfirmDialog
        visible={confirmExit}
        title="Sair do cadastro?"
        message="Os dados preenchidos ficam guardados enquanto o aplicativo estiver aberto. Você pode continuar depois pela tela inicial."
        confirmLabel="Sair do cadastro"
        cancelLabel="Continuar preenchendo"
        onCancel={() => setConfirmExit(false)}
        onConfirm={() => {
          setConfirmExit(false);
          router.dismissTo('/');
        }}
      />
    </Screen>
  );
}

function StepIssue({ step }: { step: RegistrationStep }) {
  const { form } = useRegistrationDraft();
  const fields = REGISTRATION_STEP_FIELDS[step];
  const { errors } = useFormState({ control: form.control, name: [...fields] });
  const message = fields.map((field) => errors[field]?.message).find((value) => typeof value === 'string');
  if (!message) return null;

  return (
    <View style={styles.issue} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Icon name="alert-circle-outline" size="sm" color="danger" />
      <AppText variant="caption" color="danger" style={styles.issueText}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  subtitle: { marginTop: -spacing.xs },
  footer: { gap: spacing.sm },
  issue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.sm,
    backgroundColor: colors.dangerSoft,
  },
  issueText: { flex: 1 },
});
