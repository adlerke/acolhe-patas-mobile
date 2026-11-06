import { useLocalSearchParams, useRouter } from 'expo-router';
import { Controller, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import {
  AGE_GROUPS,
  ANIMAL_COLORS,
  ANIMAL_SIZES,
  COAT_LENGTHS,
  LIMITS,
  SPECIES,
  speciesUsesSize,
} from '@/domain';
import { AppText, Button, ChipGroup, ChoiceCard, SwitchRow, TextField } from '@/shared/components';
import { spacing } from '@/shared/theme';

import { PhotoPicker } from '../../components/PhotoPicker';
import { ageLabels, coatLabels, colorLabels, sizeLabels, speciesIcons, speciesLabels } from '../../labels';
import { useRegistrationDraft } from '../RegistrationDraftProvider';
import { RegistrationStepLayout } from '../RegistrationStepLayout';

const speciesDescriptions = {
  dog: undefined,
  cat: undefined,
  other: 'Descreva o animal no campo de descrição.',
} as const;

export function IdentificationStep() {
  const router = useRouter();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const { form, validateStep } = useRegistrationDraft();
  const { control, setValue } = form;
  const species = useWatch({ control, name: 'species' });

  const next = async () => {
    if (!(await validateStep('identification'))) return;
    if (edit) router.back();
    else router.push('/register/location');
  };

  return (
    <RegistrationStepLayout
      step={1}
      validates="identification"
      title="Como é o animal?"
      subtitle="Essas informações ajudam a reconhecê-lo e a encontrar registros semelhantes."
      footer={
        <Button
          label={edit ? 'Salvar e voltar à revisão' : 'Continuar'}
          onPress={next}
          iconRight={edit ? undefined : 'arrow-forward'}
          testID="identification-next"
        />
      }
    >
      <Controller
        control={control}
        name="photo"
        render={({ field }) => <PhotoPicker value={field.value} onChange={field.onChange} species={species} />}
      />

      <Controller
        control={control}
        name="species"
        render={({ field, fieldState }) => (
          <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel="Espécie">
            <AppText variant="label">Espécie</AppText>
            {SPECIES.map((value) => (
              <ChoiceCard
                key={value}
                title={speciesLabels[value]}
                description={speciesDescriptions[value]}
                icon={speciesIcons[value]}
                selected={field.value === value}
                testID={`species-${value}`}
                onPress={() => {
                  field.onChange(value);
                  if (!speciesUsesSize(value)) setValue('size', null);
                }}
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
        name="colors"
        render={({ field, fieldState }) => (
          <View style={styles.group}>
            <AppText variant="label">Cores predominantes</AppText>
            <AppText variant="caption" color="textSecondary">
              Selecione até {LIMITS.maxColors}.
            </AppText>
            <ChipGroup
              multiple
              max={LIMITS.maxColors}
              accessibilityLabel="Cores predominantes"
              options={ANIMAL_COLORS.map((value) => ({ value, label: colorLabels[value] }))}
              value={field.value}
              onChange={field.onChange}
            />
            {fieldState.error ? (
              <AppText variant="caption" color="danger">
                {fieldState.error.message}
              </AppText>
            ) : null}
          </View>
        )}
      />

      {species === null || speciesUsesSize(species) ? (
        <Controller
          control={control}
          name="size"
          render={({ field }) => (
            <View style={styles.group}>
              <AppText variant="label">Porte aproximado</AppText>
              <ChipGroup
                accessibilityLabel="Porte aproximado"
                options={ANIMAL_SIZES.map((value) => ({ value, label: sizeLabels[value] }))}
                value={field.value}
                onChange={(value) => field.onChange(field.value === value ? null : value)}
              />
            </View>
          )}
        />
      ) : null}

      <Controller
        control={control}
        name="coat"
        render={({ field }) => (
          <View style={styles.group}>
            <AppText variant="label">Pelagem</AppText>
            <ChipGroup
              accessibilityLabel="Pelagem"
              options={COAT_LENGTHS.map((value) => ({ value, label: coatLabels[value] }))}
              value={field.value}
              onChange={field.onChange}
            />
          </View>
        )}
      />

      <Controller
        control={control}
        name="ageGroup"
        render={({ field }) => (
          <View style={styles.group}>
            <AppText variant="label">Idade aparente</AppText>
            <ChipGroup
              accessibilityLabel="Idade aparente"
              options={AGE_GROUPS.map((value) => ({ value, label: ageLabels[value] }))}
              value={field.value}
              onChange={field.onChange}
            />
          </View>
        )}
      />

      <Controller
        control={control}
        name="hasCollar"
        render={({ field }) => (
          <SwitchRow
            label="Usa coleira"
            description="Coleira, lenço ou plaquinha de identificação."
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <Controller
        control={control}
        name="distinctiveMarks"
        render={({ field, fieldState }) => (
          <TextField
            label="Sinais particulares"
            optional
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            maxLength={LIMITS.distinctiveMarks}
            placeholder="Ex.: mancha branca no peito, orelha cortada"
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
            maxLength={LIMITS.description}
            placeholder="Comportamento, o que você viu, outras informações úteis"
          />
        )}
      />
    </RegistrationStepLayout>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.xs },
});
