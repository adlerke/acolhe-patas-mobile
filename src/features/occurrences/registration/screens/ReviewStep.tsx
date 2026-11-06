import { useRouter, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { REGISTRATION_STEP_FIELDS, speciesUsesSize, type RegistrationField } from '@/domain';
import { AppText, Button, Card, FeedbackBanner, InfoRow, PhotoView } from '@/shared/components';
import { spacing } from '@/shared/theme';
import { formatAccuracy, formatCoordinates } from '@/shared/utils/format';

import {
  ageLabels,
  coatLabels,
  conditionLabels,
  describeColors,
  locationSourceLabels,
  sizeLabels,
  speciesLabels,
} from '../../labels';
import { useRegistrationDraft, type RegistrationStep } from '../RegistrationDraftProvider';
import { RegistrationStepLayout } from '../RegistrationStepLayout';

const STEP_NAMES: Record<RegistrationStep, string> = {
  identification: 'Identificação',
  location: 'Localização',
  condition: 'Condição observada',
};

const EDIT_ROUTES: Record<RegistrationStep, Href> = {
  identification: '/register?edit=1',
  location: '/register/location?edit=1',
  condition: '/register/condition?edit=1',
};

export function ReviewStep() {
  const router = useRouter();
  const { form } = useRegistrationDraft();
  useWatch({ control: form.control });
  const values = form.getValues();
  const [invalidSteps, setInvalidSteps] = useState<RegistrationStep[]>([]);

  const edit = (step: RegistrationStep) => router.push(EDIT_ROUTES[step]);

  const proceed = async () => {
    const valid = await form.trigger();
    if (!valid) {
      const errors = form.formState.errors;
      const steps = (Object.keys(REGISTRATION_STEP_FIELDS) as RegistrationStep[]).filter((step) =>
        (REGISTRATION_STEP_FIELDS[step] as readonly RegistrationField[]).some((field) => errors[field]),
      );
      setInvalidSteps(steps);
      return;
    }
    setInvalidSteps([]);
    router.push('/register/matches');
  };

  const { species, location, condition, colors } = values;

  return (
    <RegistrationStepLayout
      step={4}
      title="Revise as informações"
      subtitle="Confira os dados antes de verificarmos registros semelhantes."
      footer={
        <Button
          label="Verificar registros semelhantes"
          onPress={proceed}
          icon="search-outline"
          testID="review-next"
        />
      }
    >
      {invalidSteps.length > 0 ? (
        <FeedbackBanner
          tone="error"
          title="Faltam informações obrigatórias"
          message={`Revise: ${invalidSteps.map((s) => STEP_NAMES[s]).join(', ')}.`}
        />
      ) : null}

      <Section title="Identificação" onEdit={() => edit('identification')}>
        {values.photo ? (
          <PhotoView
            photo={values.photo}
            species={species ?? undefined}
            accessibilityLabel="Foto do animal"
          />
        ) : (
          <FeedbackBanner
            tone="warning"
            message="Sem foto. Você pode concluir assim, mas uma foto ajuda outras pessoas a reconhecerem o animal."
          />
        )}
        <InfoRow icon="paw-outline" label="Espécie" value={species ? speciesLabels[species] : 'Não informada'} />
        <InfoRow
          icon="color-palette-outline"
          label="Cores"
          value={colors.length > 0 ? capitalize(describeColors(colors)) : 'Não informadas'}
        />
        {species === null || speciesUsesSize(species) ? (
          <InfoRow icon="resize-outline" label="Porte" value={values.size ? sizeLabels[values.size] : 'Não informado'} />
        ) : null}
        <InfoRow
          icon="brush-outline"
          label="Pelagem e idade"
          value={`${coatLabels[values.coat]} · ${ageLabels[values.ageGroup]}`}
        />
        <InfoRow icon="ribbon-outline" label="Coleira" value={values.hasCollar ? 'Sim' : 'Não'} />
        {values.distinctiveMarks.trim() ? (
          <InfoRow icon="finger-print-outline" label="Sinais particulares" value={values.distinctiveMarks} />
        ) : null}
        {values.description.trim() ? (
          <InfoRow icon="document-text-outline" label="Descrição" value={values.description} />
        ) : null}
      </Section>

      <Section title="Localização" onEdit={() => edit('location')}>
        {location ? (
          <InfoRow
            icon="location-outline"
            label={locationSourceLabels[location.source]}
            value={location.description?.trim() || 'Sem referência textual'}
            hint={[
              location.coordinates ? formatCoordinates(location.coordinates) : 'Sem coordenadas',
              location.accuracyMeters !== null ? formatAccuracy(location.accuracyMeters) : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          />
        ) : (
          <AppText variant="bodySmall" color="danger">
            Localização não informada.
          </AppText>
        )}
      </Section>

      <Section title="Condição observada" onEdit={() => edit('condition')}>
        {condition ? (
          <InfoRow
            icon={conditionLabels[condition].icon}
            label="Sua observação"
            value={conditionLabels[condition].title}
            hint={values.conditionNote.trim() || undefined}
          />
        ) : (
          <AppText variant="bodySmall" color="danger">
            Condição não informada.
          </AppText>
        )}
      </Section>
    </RegistrationStepLayout>
  );
}

function Section({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <Card>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <AppText variant="cardTitle" style={styles.flex}>
            {title}
          </AppText>
          <Button label="Editar" accessibilityLabel={`Editar ${title.toLowerCase()}`} onPress={onEdit} variant="text" icon="create-outline" compact />
        </View>
        {children}
      </View>
    </Card>
  );
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  sectionHeader: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
