import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { getCampaign } from '@/domain';
import { useServices } from '@/infrastructure/services/ServicesProvider';
import {
  AppText,
  Card,
  ErrorState,
  InfoRow,
  LinkifiedText,
  LoadingState,
  PhotoView,
  Screen,
  ScreenHeader,
  StatusBadge,
} from '@/shared/components';
import { useAsyncResource } from '@/shared/hooks/useAsyncResource';
import { spacing } from '@/shared/theme';

import { campaignCategoryLabel, formatCampaignDate } from '../labels';

function useCampaignDetailsBack() {
  const router = useRouter();
  return router.canGoBack()
    ? () => router.back()
    : () => router.dismissTo('/campaigns');
}

export function CampaignDetailsScreen() {
  const services = useServices();
  const { id } = useLocalSearchParams<{ id: string }>();
  const onBack = useCampaignDetailsBack();
  const details = useAsyncResource(() => getCampaign(services, id), [services, id]);

  const header = <ScreenHeader title="Campanha" onBack={onBack} />;

  if (details.status === 'loading' && !details.data) {
    return (
      <Screen header={header}>
        <LoadingState message="Carregando campanha…" />
      </Screen>
    );
  }

  if (details.status === 'error' || !details.data) {
    return (
      <Screen header={header}>
        <ErrorState
          message={details.error?.message ?? 'Campanha não encontrada.'}
          onRetry={details.reload}
        />
      </Screen>
    );
  }

  const campaign = details.data;
  const period = campaign.endsAt
    ? `${formatCampaignDate(campaign.eventDate)} até ${formatCampaignDate(campaign.endsAt)}`
    : formatCampaignDate(campaign.eventDate);

  return (
    <Screen header={header}>
      <PhotoView photo={campaign.banner} accessibilityLabel={`Imagem de ${campaign.title}`} aspectRatio={16 / 9} />
      <View style={styles.header}>
        <StatusBadge label={campaignCategoryLabel(campaign)} tone="primary" />
        <AppText variant="screenTitle">{campaign.title}</AppText>
      </View>
      <Card>
        <View style={styles.infoRows}>
          <InfoRow icon="calendar-outline" label="Período" value={period} />
          {campaign.audience ? <InfoRow icon="people-outline" label="Público" value={campaign.audience} /> : null}
          {campaign.objective ? (
            <InfoRow
              icon="flag-outline"
              label="Objetivo"
              value={<LinkifiedText variant="body">{campaign.objective}</LinkifiedText>}
            />
          ) : null}
        </View>
      </Card>
      <Card>
        <AppText variant="sectionTitle">Sobre</AppText>
        <LinkifiedText variant="body" color="textSecondary">
          {campaign.description}
        </LinkifiedText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.xs },
  infoRows: { gap: spacing.md },
});
