import { StyleSheet, View } from 'react-native';

import type { PossibleMatch } from '@/domain';
import { AppText, Button, Card, Icon, PhotoView, StatusBadge } from '@/shared/components';
import { spacing } from '@/shared/theme';
import { formatDistance, formatRelative } from '@/shared/utils/format';

import { describeTraits, matchReasonLabels, occurrenceTitle } from '../labels';

export interface MatchCardProps {
  readonly match: PossibleMatch;
  readonly onSelect: () => void;
}

/** Possível correspondência — a decisão sobre ser o mesmo animal é do cidadão. */
export function MatchCard({ match, onSelect }: MatchCardProps) {
  const { occurrence, distanceMeters, reasons } = match;
  const title = occurrenceTitle(occurrence);

  return (
    <Card padded={false} testID={`match-card-${occurrence.id}`}>
      <PhotoView
        photo={occurrence.photo}
        species={occurrence.species}
        accessibilityLabel={`Foto de ${title}`}
        aspectRatio={16 / 10}
        rounded="none"
      />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant="cardTitle" style={styles.flex}>
            {title}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {occurrence.id}
          </AppText>
        </View>
        <AppText variant="bodySmall" color="textSecondary">
          {describeTraits(occurrence)}
        </AppText>
        {occurrence.description ? (
          <AppText variant="bodySmall" numberOfLines={3}>
            {occurrence.description}
          </AppText>
        ) : null}

        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Icon name="time-outline" size="sm" color="textSecondary" />
            <AppText variant="caption" color="textSecondary">
              Último avistamento {formatRelative(occurrence.lastSightedAt)}
            </AppText>
          </View>
          <View style={styles.metaItem}>
            <Icon name="navigate-outline" size="sm" color="textSecondary" />
            <AppText variant="caption" color="textSecondary">
              {distanceMeters !== null
                ? `A ${formatDistance(distanceMeters)} do local informado`
                : 'Distância indisponível (sem coordenadas)'}
            </AppText>
          </View>
        </View>

        <View style={styles.reasons}>
          {reasons.map((reason) => (
            <StatusBadge key={reason} label={matchReasonLabels[reason]} tone="primary" />
          ))}
        </View>

        <Button
          label="Este é o mesmo animal"
          onPress={onSelect}
          variant="secondary"
          icon="checkmark-circle-outline"
          accessibilityHint="Abre esta ocorrência para você comparar e registrar um avistamento"
          testID={`match-select-${occurrence.id}`}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  body: { padding: spacing.md, gap: spacing.xs },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
  flex: { flex: 1 },
  meta: { gap: spacing.xxs, marginTop: spacing.xxs },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  reasons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xxs, marginVertical: spacing.xs },
});
