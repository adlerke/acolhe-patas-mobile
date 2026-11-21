import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ADOPTION_CARE_KEYS, getAdoption, type AdoptionProfile } from '@/domain';
import { useServices } from '@/infrastructure/services/ServicesProvider';
import {
  AppText,
  Button,
  Card,
  ErrorState,
  FeedbackBanner,
  Icon,
  LoadingState,
  Screen,
  ScreenHeader,
  StatusBadge,
} from '@/shared/components';
import { useAsyncResource } from '@/shared/hooks/useAsyncResource';
import { colors, radii, spacing } from '@/shared/theme';
import { instagramHandle, instagramProfileHref, whatsappAdoptionHref } from '@/shared/utils/contactLinks';
import { formatDate } from '@/shared/utils/format';
import { openExternalUrl } from '@/shared/utils/openExternalUrl';

import { AdoptionGallery } from '../components/AdoptionGallery';
import {
  adoptionAgeLabel,
  adoptionCareLabel,
  adoptionSexLabel,
  adoptionSizeLabel,
  adoptionSpeciesLabel,
  rescueDateIso,
} from '../labels';

export function AdoptionDetailsScreen() {
  const router = useRouter();
  const services = useServices();
  const { id } = useLocalSearchParams<{ id: string }>();
  const details = useAsyncResource(() => getAdoption(services, id), [services, id]);
  const [contactError, setContactError] = useState<string | null>(null);

  const onBack = router.canGoBack() ? () => router.back() : () => router.dismissTo('/adoption');
  const header = <ScreenHeader title="Para adoção" onBack={onBack} />;

  if (details.status === 'loading' && !details.data) {
    return (
      <Screen header={header}>
        <LoadingState message="Carregando perfil…" />
      </Screen>
    );
  }

  if (details.status === 'error' || !details.data) {
    return (
      <Screen header={header}>
        <ErrorState
          message={details.error?.message ?? 'Este animal não está mais disponível para adoção.'}
          onRetry={details.error?.code === 'not_found' ? undefined : details.reload}
        />
      </Screen>
    );
  }

  const profile = details.data;

  const contact = async (kind: 'whatsapp' | 'instagram') => {
    setContactError(null);
    const href =
      kind === 'whatsapp' && profile.contactWhatsapp
        ? whatsappAdoptionHref(profile.contactWhatsapp, profile.name, profile.id)
        : profile.contactInstagram
          ? instagramProfileHref(profile.contactInstagram)
          : null;
    if (!href) return;
    const opened = await openExternalUrl(href);
    if (!opened) {
      setContactError(kind === 'whatsapp' ? 'Não foi possível abrir o WhatsApp.' : 'Não foi possível abrir o Instagram.');
    }
  };

  const footer = (
    <View style={styles.footer}>
      {profile.contactWhatsapp ? (
        <Button
          label="Conversar no WhatsApp"
          icon="logo-whatsapp"
          onPress={() => contact('whatsapp')}
          accessibilityHint={`Abre o WhatsApp de ${profile.organizationName} com uma mensagem sobre ${profile.name}`}
        />
      ) : null}
      {profile.contactInstagram ? (
        <Button
          label={profile.contactWhatsapp ? 'Ver Instagram' : 'Falar pelo Instagram'}
          icon="logo-instagram"
          variant={profile.contactWhatsapp ? 'secondary' : 'primary'}
          onPress={() => contact('instagram')}
          accessibilityHint={`Abre o perfil @${instagramHandle(profile.contactInstagram)} no Instagram`}
        />
      ) : null}
    </View>
  );

  return (
    <Screen header={header} footer={footer}>
      <AdoptionGallery photos={profile.photos} name={profile.name} />

      <View style={styles.identity}>
        <AppText variant="screenTitle" accessibilityRole="header">
          {profile.name}
        </AppText>
        <View style={styles.idRow}>
          <StatusBadge label={adoptionSpeciesLabel[profile.species]} tone="primary" />
          <AppText variant="caption" color="textSecondary" selectable>
            ID do animal: {profile.id}
          </AppText>
        </View>
      </View>

      {contactError ? <FeedbackBanner tone="error" message={contactError} /> : null}

      <Facts profile={profile} />

      {profile.description ? (
        <Card>
          <View style={styles.section}>
            <AppText variant="sectionTitle">Sobre</AppText>
            <AppText variant="body" color="textSecondary">
              {profile.description}
            </AppText>
          </View>
        </Card>
      ) : null}

      <CareCard profile={profile} />

      {profile.notes ? (
        <Card>
          <View style={styles.section}>
            <AppText variant="sectionTitle">Observações</AppText>
            <AppText variant="body" color="textSecondary">
              {profile.notes}
            </AppText>
          </View>
        </Card>
      ) : null}

      <Card
        onPress={() => router.push({ pathname: '/organizations/[id]', params: { id: profile.organizationId } })}
        accessibilityLabel={`Responsável: ${profile.organizationName}`}
        accessibilityHint="Abre o perfil da organização"
      >
        <View style={styles.organization}>
          <View style={styles.logo}>
            {profile.organizationLogoUri ? (
              <Image source={{ uri: profile.organizationLogoUri }} style={styles.logoImage} contentFit="contain" />
            ) : (
              <AppText variant="cardTitle" color="primary">
                {profile.organizationName.charAt(0).toUpperCase()}
              </AppText>
            )}
          </View>
          <View style={styles.flex}>
            <AppText variant="caption" color="textSecondary">
              Responsável pela adoção
            </AppText>
            <AppText variant="bodyMedium" numberOfLines={2}>
              {profile.organizationName}
            </AppText>
            {profile.cityName ? (
              <AppText variant="caption" color="textSecondary">
                {profile.cityName}
              </AppText>
            ) : null}
          </View>
          <Icon name="chevron-forward" size="md" color="textSecondary" />
        </View>
      </Card>
    </Screen>
  );
}

function Facts({ profile }: { profile: AdoptionProfile }) {
  const facts = [
    { label: 'Sexo', value: adoptionSexLabel[profile.sex] },
    { label: 'Idade', value: adoptionAgeLabel[profile.ageGroup] },
    { label: 'Porte', value: adoptionSizeLabel[profile.size] },
    { label: 'Resgate', value: profile.rescuedAt ? formatDate(rescueDateIso(profile.rescuedAt)) : 'Não informado' },
  ];
  return (
    <View style={styles.facts}>
      {facts.map((fact) => (
        <View key={fact.label} style={styles.fact} accessible accessibilityLabel={`${fact.label}: ${fact.value}`}>
          <AppText variant="caption" color="textSecondary">
            {fact.label}
          </AppText>
          <AppText variant="bodyMedium" numberOfLines={1}>
            {fact.value}
          </AppText>
        </View>
      ))}
    </View>
  );
}

function CareCard({ profile }: { profile: AdoptionProfile }) {
  const done = ADOPTION_CARE_KEYS.filter((key) => profile.care[key]);
  if (done.length === 0 && !profile.careNotes) return null;
  return (
    <Card>
      <View style={styles.section}>
        <AppText variant="sectionTitle">Cuidados</AppText>
        {done.length > 0 ? (
          <View style={styles.badges}>
            {done.map((key) => (
              <StatusBadge key={key} label={adoptionCareLabel[key]} tone="primary" icon="checkmark-circle" />
            ))}
          </View>
        ) : null}
        {profile.careNotes ? (
          <AppText variant="body" color="textSecondary">
            {profile.careNotes}
          </AppText>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  identity: { gap: spacing.xs },
  idRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xs },
  section: { gap: spacing.xs },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  fact: {
    flexBasis: '48%',
    flexGrow: 1,
    gap: 2,
    padding: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  organization: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  logo: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoImage: { width: '100%', height: '100%' },
  footer: { gap: spacing.xs },
});
