import { StyleSheet, View } from 'react-native';

import type { RecentUpdateItem } from '@/domain';
import { occurrenceTitle, operationalStatusLabels, sightingTypeLabels } from '@/features/occurrences/labels';
import {
  AppText,
  Button,
  Card,
  FeedbackBanner,
  Icon,
  LoadingState,
  PhotoView,
  SectionHeader,
} from '@/shared/components';
import type { AsyncResource } from '@/shared/hooks/useAsyncResource';
import { colors, radii, spacing } from '@/shared/theme';
import { formatRelative } from '@/shared/utils/format';

interface Props {
  readonly state: AsyncResource<RecentUpdateItem[]> & { reload: () => void };
  readonly onOpen: (occurrenceId: string) => void;
}

/** Atualizações de outras pessoas e de equipes autorizadas nas ocorrências do usuário. */
export function RecentUpdates({ state, onOpen }: Props) {
  return (
    <View style={styles.container}>
      <SectionHeader title="Atualizações recentes" />
      {state.status === 'loading' && !state.data ? (
        <LoadingState message="Buscando atualizações…" />
      ) : state.status === 'error' ? (
        <FeedbackBanner
          tone="error"
          message={state.error.message}
          action={<Button label="Tentar novamente" onPress={state.reload} variant="text" compact icon="refresh" />}
        />
      ) : state.data && state.data.length > 0 ? (
        <Card padded={false}>
          {state.data.map((item, index) => (
            <UpdateRow key={item.event.id} item={item} onPress={() => onOpen(item.occurrence.id)} divider={index > 0} />
          ))}
        </Card>
      ) : (
        <Card tone="muted">
          <AppText variant="bodySmall" color="textSecondary">
            Ainda não há atualizações de outras pessoas ou equipes nas suas ocorrências.
          </AppText>
        </Card>
      )}
    </View>
  );
}

function UpdateRow({ item, onPress, divider }: { item: RecentUpdateItem; onPress: () => void; divider: boolean }) {
  const { event, occurrence } = item;
  const official = event.kind === 'official';
  const label = official
    ? `Atualização oficial: ${operationalStatusLabels[event.update.status].label}`
    : sightingTypeLabels[event.sighting.type].title;
  const title = occurrenceTitle(occurrence);

  return (
    <Card
      onPress={onPress}
      style={[styles.row, divider && styles.divider]}
      accessibilityLabel={`${label}. ${title}, ${formatRelative(event.at)}`}
    >
      <View style={styles.rowInner}>
        <View style={styles.thumb}>
          <PhotoView photo={occurrence.photo} species={occurrence.species} accessibilityLabel={title} aspectRatio={1} rounded="md" compact />
        </View>
        <View style={styles.flex}>
          <View style={styles.labelRow}>
            <Icon name={official ? 'shield-checkmark' : 'eye-outline'} size="sm" color={official ? 'primary' : 'textSecondary'} />
            <AppText variant="label" color={official ? 'primary' : 'text'} style={styles.flex} numberOfLines={2}>
              {label}
            </AppText>
          </View>
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {title} · {occurrence.id} · {formatRelative(event.at)}
          </AppText>
        </View>
        <Icon name="chevron-forward" size="md" color="textSecondary" />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  row: { borderWidth: 0, borderRadius: 0, elevation: 0, shadowOpacity: 0 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  thumb: { width: 48, borderRadius: radii.md },
  flex: { flex: 1 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
});
