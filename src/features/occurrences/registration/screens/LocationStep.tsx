import { useLocalSearchParams, useRouter } from 'expo-router';
import { Controller } from 'react-hook-form';

import { usePreferences } from '@/features/profile/PreferencesProvider';
import { Button } from '@/shared/components';

import { LocationField } from '../../components/LocationField';
import { useRegistrationDraft } from '../RegistrationDraftProvider';
import { RegistrationStepLayout } from '../RegistrationStepLayout';

export function LocationStep() {
  const router = useRouter();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const { form, validateStep } = useRegistrationDraft();
  const { preferences } = usePreferences();

  const next = async () => {
    if (!(await validateStep('location'))) return;
    if (edit) router.back();
    else router.push('/register/condition');
  };

  return (
    <RegistrationStepLayout
      step={2}
      validates="location"
      title="Onde o animal está?"
      subtitle="Informe o local onde você o encontrou."
      footer={
        <Button
          label={edit ? 'Salvar e voltar à revisão' : 'Continuar'}
          onPress={next}
          iconRight={edit ? undefined : 'arrow-forward'}
          testID="location-next"
        />
      }
    >
      <Controller
        control={form.control}
        name="location"
        render={({ field, fieldState }) => (
          <LocationField
            value={field.value}
            onChange={(value) => {
              field.onChange(value);
              if (fieldState.error) void validateStep('location');
            }}
            error={fieldState.error?.message}
            autoRequest={preferences.autoRequestLocation}
            justification="Usamos sua localização somente agora, com sua permissão, para registrar onde o animal foi visto e verificar registros próximos. Se preferir, descreva o local manualmente."
          />
        )}
      />
    </RegistrationStepLayout>
  );
}
