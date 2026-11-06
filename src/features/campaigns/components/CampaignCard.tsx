import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import type { Campaign } from '@/domain';
import { toImageSource } from '@/shared/components/PhotoView';
import { AppText, Card, Icon, StatusBadge } from '@/shared/components';
import { colors, spacing } from '@/shared/theme';

import { campaignCategoryLabel, formatCampaignDate } from '../labels';

export function CampaignCard({ campaign, onPress }: { campaign: Campaign; onPress: () => void }) {
  const source = campaign.banner ? toImageSource(campaign.banner) : null;
  const period = formatCampaignDate(campaign.eventDate);
  const until =
    campaign.endsAt && campaign.endsAt !== campaign.eventDate ? ` até ${formatCampaignDate(campaign.endsAt)}` : '';
  const summary = campaign.objective?.trim() || campaign.description.trim();
  const audience = campaign.audience?.trim();

  return (
    <Card
      padded={false}
      onPress={onPress}
      accessibilityLabel={campaign.title}
      accessibilityHint="Abre os detalhes da campanha"
      style={styles.card}
    >
      {source ? (
        <Image source={source} style={styles.banner} contentFit="cover" accessibilityLabel={`Imagem de ${campaign.title}`} />
      ) : (
        <View style={styles.bannerPlaceholder}>
          <Icon name="megaphone-outline" size="lg" color="textSecondary" />
          <AppText variant="caption" color="textSecondary">
            Campanha
          </AppText>
        </View>
      )}
      <View style={styles.body}>
        <View style={styles.metaRow}>
          <StatusBadge label={campaignCategoryLabel(campaign)} tone="primary" />
          <AppText variant="caption" color="textSecondary">
            {period}
            {until}
          </AppText>
        </View>
        <AppText variant="cardTitle" numberOfLines={2}>
          {campaign.title}
        </AppText>
        {summary ? (
          <AppText variant="bodySmall" color="textSecondary" numberOfLines={2}>
            {summary}
          </AppText>
        ) : null}
        {audience ? (
          <View style={styles.audienceRow}>
            <Icon name="people-outline" size="sm" color="textSecondary" />
            <AppText variant="caption" color="textSecondary" numberOfLines={1} style={styles.audienceText}>
              {audience}
            </AppText>
          </View>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  banner: {
    width: '100%',
    height: 168,
    backgroundColor: colors.surfaceMuted,
  },
  bannerPlaceholder: {
    width: '100%',
    height: 168,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  body: { padding: spacing.md, gap: spacing.xs },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  audienceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs, marginTop: spacing.xxs },
  audienceText: { flex: 1 },
});
