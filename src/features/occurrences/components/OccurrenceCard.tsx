import { StyleSheet, View } from 'react-native';

import type { Occurrence } from '@/domain';
import { AppText, Card, Icon, PhotoView, StatusBadge } from '@/shared/components';
import { sizes, spacing } from '@/shared/theme';
import { formatRelative } from '@/shared/utils/format';

import { occurrenceTitle, operationalStatusLabels } from '../labels';

export interface OccurrenceCardProps {
  readonly occurrence: Occurrence;
  readonly relation?: 'author' | 'contributor';
  readonly onPress: () => void;
}

/** Card compacto para listas do próprio usuário (não é um feed público). */
export function OccurrenceCard({ occurrence, relation, onPress }: OccurrenceCardProps) {
  const status = operationalStatusLabels[occurrence.operationalStatus];
  const title = occurrenceTitle(occurrence);
  const place = occurrence.lastKnownLocation.description ?? occurrence.location.description;

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${title}, ocorrência ${occurrence.id}. Situação oficial: ${status.label}.`}
      accessibilityHint="Abre os detalhes da ocorrência"
      testID={`occurrence-card-${occurrence.id}`}
    >
      <View style={styles.row}>
        <View style={styles.thumb}>
          <PhotoView
            photo={occurrence.photo}
            species={occurrence.species}
            accessibilityLabel={title}
            aspectRatio={1}
            rounded="md"
            compact
          />
        </View>
        <View style={styles.body}>
          <AppText variant="cardTitle" numberOfLines={1}>
            {title}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {occurrence.id}
            {relation ? ` · ${relation === 'author' ? 'Registrada por você' : 'Você avistou'}` : ''}
          </AppText>
          {place ? (
            <View style={styles.place}>
              <Icon name="location-outline" size="sm" color="textSecondary" />
              <AppText variant="caption" color="textSecondary" numberOfLines={1} style={styles.flex}>
                {place}
              </AppText>
            </View>
          ) : null}
          <View style={styles.footer}>
            <StatusBadge label={status.label} tone={status.tone} accessibilityLabel={`Situação oficial: ${status.label}`} />
            <AppText variant="caption" color="textSecondary">
              Atualizada {formatRelative(occurrence.updatedAt)}
            </AppText>
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  thumb: { width: sizes.thumbnail + spacing.md, alignSelf: 'flex-start' },
  body: { flex: 1, gap: 2 },
  flex: { flex: 1 },
  place: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  footer: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.xxs },
});
