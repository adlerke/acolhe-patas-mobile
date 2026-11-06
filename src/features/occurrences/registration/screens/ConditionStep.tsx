import { useLocalSearchParams, useRouter } from 'expo-router';
import { Controller } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { LIMITS, OBSERVED_CONDITIONS } from '@/domain';
import { AppText, Button, ChoiceCard, FeedbackBanner, TextField } from '@/shared/components';
import { spacing } from '@/shared/theme';

import { conditionLabels } from '../../labels';
import { useRegistrationDraft } from '../RegistrationDraftProvider';
import { RegistrationStepLayout } from '../RegistrationStepLayout';

export function ConditionStep() {
  const router = useRouter();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const { form, validateStep } = useRegistrationDraft();

  const next = async () => {
    if (!(await validateStep('condition'))) return;
    if (edit) router.back();
    else router.push('/register/review');
  };

  return (
    <RegistrationStepLayout
      step={3}
      validates="condition"
      title="Como o animal parecia estar?"
      subtitle="Conte o que você observou no momento."
      footer={
        <Button
          label={edit ? 'Salvar e voltar à revisão' : 'Revisar cadastro'}
          onPress={next}
          iconRight={edit ? undefined : 'arrow-forward'}
          testID="condition-next"
        />
      }
    >
      <FeedbackBanner
        tone="info"
        message="Esta é a sua observação como cidadão, não um diagnóstico. A avaliação oficial cabe às equipes autorizadas."
      />

      <Controller
        control={form.control}
        name="condition"
        render={({ field, fieldState }) => (
          <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel="Condição observada">
            {OBSERVED_CONDITIONS.map((value) => (
              <ChoiceCard
                key={value}
                title={conditionLabels[value].title}
                description={conditionLabels[value].description}
                icon={conditionLabels[value].icon}
                iconColor={value === 'injured_or_at_risk' ? 'danger' : 'primary'}
                selected={field.value === value}
                onPress={() => field.onChange(value)}
                testID={`condition-${value}`}
              />
            ))}
            {fieldState.error ? (
              <AppText variant="caption" color="danger">
                {fieldState.error.message}
              </AppText>
            ) : null}
          </View>
        )}
      />

      <Controller
        control={form.control}
        name="conditionNote"
        render={({ field, fieldState }) => (
          <TextField
            label="O que você observou"
            optional
            multiline
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            maxLength={LIMITS.conditionNote}
            placeholder="Ex.: mancando, muito magro, assustado, perto de uma via movimentada"
          />
        )}
      />

      <FeedbackBanner
        tone="warning"
        title="Situação de emergência?"
        message="Se o animal estiver em perigo imediato, procure também os serviços locais de proteção animal ou a defesa civil. O registro no app não aciona resgate automático."
      />
    </RegistrationStepLayout>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.xs },
});
