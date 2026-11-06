import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import {
  CITIZEN_SIGHTING_TYPES,
  EMPTY_SIGHTING_FORM,
  LIMITS,
  registerSighting,
  sightingFormSchema,
  type RegistrationFormValues,
  type SightingFormValues,
} from '@/domain';
import { useCurrentUser } from '@/features/auth/SessionProvider';
import { LocationField } from '@/features/occurrences/components/LocationField';
import { PhotoPicker } from '@/features/occurrences/components/PhotoPicker';
import { occurrenceTitle, sightingTypeLabels } from '@/features/occurrences/labels';
import { useRegistrationDraft } from '@/features/occurrences/registration/RegistrationDraftProvider';
import { usePreferences } from '@/features/profile/PreferencesProvider';
import { useServices } from '@/infrastructure/services/ServicesProvider';
import {
  AppText,
  Button,
  Card,
  ChoiceCard,
  ErrorState,
  FeedbackBanner,
  LoadingState,
  PhotoView,
  Screen,
  ScreenHeader,
  TextField,
} from '@/shared/components';
import { useAsyncResource } from '@/shared/hooks/useAsyncResource';
import { spacing } from '@/shared/theme';
import { flash } from '@/shared/utils/flash';
import { formatRelative } from '@/shared/utils/format';

const typeIcons = {
  still_present: 'location-outline',
  seen_again: 'navigate-outline',
  not_found: 'eye-off-outline',
} as const;

const typeTitles = {
  still_present: 'Ainda está no local',
  seen_again: 'Vi em outro local',
  not_found: 'Não encontrei mais no local',
} as const;

/** Cada envio cria um novo evento vinculado à ocorrência; nada é sobrescrito. */
export function SightingFormScreen() {
  const router = useRouter();
  const services = useServices();
  const user = useCurrentUser();
  const draft = useRegistrationDraft();
  const { preferences } = usePreferences();
  const { id, fromRegistration } = useLocalSearchParams<{ id: string; fromRegistration?: string }>();
  const usingDraft = fromRegistration === '1';
  const [submitError, setSubmitError] = useState<string | null>(null);

  const occurrence = useAsyncResource(() => services.occurrences.getById(id), [services, id]);

  const { control, handleSubmit, formState, trigger } = useForm<SightingFormValues>({
    resolver: zodResolver(sightingFormSchema),
    defaultValues: usingDraft ? fromDraft(draft.form.getValues()) : EMPTY_SIGHTING_FORM,
    mode: 'onTouched',
  });
  const type = useWatch({ control, name: 'type' });
  const validationIssue = [formState.errors.type, formState.errors.location, formState.errors.description].find(
    (error) => error?.message,
  )?.message;

  const submit = handleSubmit(async (values) => {
    setSubmitError(null);
    const result = await registerSighting(services, id, values, user.id);
    if (!result.ok) {
      setSubmitError(result.error.message);
      return;
    }
    flash.set(`occurrence:${id}`, 'Avistamento registrado. Obrigado por manter as informações atualizadas!');
    if (usingDraft) {
      draft.discard();
      router.dismissTo('/');
      router.push({ pathname: '/occurrence/[id]', params: { id } });
    } else {
      router.back();
    }
  });

  if (occurrence.status === 'loading') {
    return (
      <Screen header={<ScreenHeader title="Atualizar avistamento" backIcon="close" />}>
        <LoadingState />
      </Screen>
    );
  }

  if (occurrence.status === 'error') {
    return (
      <Screen header={<ScreenHeader title="Atualizar avistamento" backIcon="close" />}>
        <ErrorState message={occurrence.error.message} onRetry={occurrence.reload} />
      </Screen>
    );
  }

  const target = occurrence.data;
  const closed = target.operationalStatus === 'closed' || target.operationalStatus === 'cancelled' || target.operationalStatus === 'rescued';

  return (
    <Screen
      keyboardAware
      header={
        <ScreenHeader
          title="Atualizar avistamento"
          subtitle="Conte o que você observou agora. A atualização será adicionada ao histórico."
          backIcon="close"
        />
      }
      footer={
        closed ? undefined : (
          <View style={styles.footer}>
            {submitError ? <FeedbackBanner tone="error" message={submitError} testID="sighting-error" /> : null}
            {!submitError && validationIssue ? <FeedbackBanner tone="error" message={validationIssue} /> : null}
            <Button
              label={submitError ? 'Tentar enviar novamente' : 'Registrar avistamento'}
              onPress={submit}
              loading={formState.isSubmitting}
              loadingLabel="Enviando…"
              icon="send-outline"
              testID="sighting-submit"
            />
          </View>
        )
      }
    >
      <Card>
        <View style={styles.summary}>
          <View style={styles.thumb}>
            <PhotoView
              photo={target.photo}
              species={target.species}
              accessibilityLabel={occurrenceTitle(target)}
              aspectRatio={1}
              rounded="md"
              compact
            />
          </View>
          <View style={styles.flex}>
            <AppText variant="cardTitle">{occurrenceTitle(target)}</AppText>
            <AppText variant="caption" color="textSecondary">
              {target.id} · último avistamento {formatRelative(target.lastSightedAt)}
            </AppText>
          </View>
        </View>
      </Card>

      {closed ? (
        <FeedbackBanner
          tone="info"
          message="Esta ocorrência foi encerrada pela equipe responsável e não recebe novos avistamentos pelo aplicativo."
        />
      ) : (
        <>
          {usingDraft ? (
            <FeedbackBanner
              tone="info"
              message="Trouxemos o local, a foto e a descrição do seu cadastro. Revise antes de enviar — nenhuma nova ocorrência será criada."
            />
          ) : null}

          <Controller
            control={control}
            name="type"
            render={({ field, fieldState }) => (
              <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel="O que você observou">
                <AppText variant="label">O que você observou?</AppText>
                {CITIZEN_SIGHTING_TYPES.map((value) => (
                  <ChoiceCard
                    key={value}
                    title={typeTitles[value]}
                    description={sightingTypeLabels[value].description}
                    icon={typeIcons[value]}
                    selected={field.value === value}
                    onPress={() => {
                      field.onChange(value);
                      if (formState.errors.location) void trigger('location');
                    }}
                    testID={`sighting-type-${value}`}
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
            control={control}
            name="location"
            render={({ field, fieldState }) => (
              <View style={styles.group}>
                <AppText variant="label">
                  {type === 'seen_again' ? 'Onde você viu o animal' : 'Sua localização atual'}
                  {type === 'seen_again' ? '' : ' (opcional)'}
                </AppText>
                <LocationField
                  value={field.value}
                  onChange={field.onChange}
                  error={fieldState.error?.message}
                  autoRequest={preferences.autoRequestLocation && !usingDraft}
                  justification="A localização é usada apenas neste avistamento, com sua permissão, para ajudar quem acompanha a ocorrência."
                />
              </View>
            )}
          />

          <Controller
            control={control}
            name="photo"
            render={({ field }) => (
              <PhotoPicker
                value={field.value}
                onChange={field.onChange}
                species={target.species}
                label="Foto do avistamento"
                helper="Opcional. Uma foto recente ajuda a confirmar as informações."
              />
            )}
          />

          <Controller
            control={control}
            name="description"
            render={({ field, fieldState }) => (
              <TextField
                label="Descrição"
                optional
                multiline
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                maxLength={LIMITS.sightingDescription}
                placeholder="Ex.: estava deitado na calçada, parecia mais calmo"
              />
            )}
          />

          {type === 'not_found' ? (
            <FeedbackBanner
              tone="warning"
              message="Informar que o animal não está mais no local não significa que ele foi resgatado, adotado ou atendido. A situação oficial não muda."
            />
          ) : null}
        </>
      )}
    </Screen>
  );
}

function fromDraft(values: RegistrationFormValues): SightingFormValues {
  return {
    type: null,
    location: values.location,
    photo: values.photo,
    description: values.description,
  };
}

const styles = StyleSheet.create({
  footer: { gap: spacing.sm },
  summary: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  thumb: { width: 56 },
  flex: { flex: 1 },
  group: { gap: spacing.xs },
});
