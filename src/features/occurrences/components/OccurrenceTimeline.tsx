import { Pressable, StyleSheet, View } from 'react-native';

import type { OperationalUpdate, TimelineEvent } from '@/domain';
import { AppText, Icon, PhotoView, StatusBadge } from '@/shared/components';
import { colors, radii, spacing } from '@/shared/theme';
import { formatDateTime, formatRelative } from '@/shared/utils/format';

import { operationalStatusLabels, sightingTypeLabels } from '../labels';

/**
 * Linha do tempo vertical. Observações de cidadãos e atualizações oficiais
 * usam marcadores e rótulos diferentes para que nunca sejam confundidas.
 */
export function OccurrenceTimeline({
  events,
  organizationIdFor,
  onOpenOrganization,
}: {
  events: readonly TimelineEvent[];
  organizationIdFor?: (update: OperationalUpdate) => string | null;
  onOpenOrganization?: (organizationId: string) => void;
}) {
  return (
    <View accessibilityRole="list">
      {events.map((event, index) => (
        <TimelineItem
          key={event.id}
          event={event}
          isLast={index === events.length - 1}
          organizationId={event.kind === 'official' ? (organizationIdFor?.(event.update) ?? null) : null}
          onOpenOrganization={onOpenOrganization}
        />
      ))}
    </View>
  );
}

function TimelineItem({
  event,
  isLast,
  organizationId,
  onOpenOrganization,
}: {
  event: TimelineEvent;
  isLast: boolean;
  organizationId: string | null;
  onOpenOrganization?: (organizationId: string) => void;
}) {
  const official = event.kind === 'official';

  return (
    <View style={styles.item}>
      <View style={styles.rail}>
        <View style={[styles.marker, official ? styles.markerOfficial : styles.markerCitizen]}>
          <Icon
            name={official ? 'shield-checkmark' : sightingTypeLabels[event.sighting.type].icon}
            size={14}
            color={official ? 'onPrimary' : 'primary'}
          />
        </View>
        {!isLast ? <View style={styles.line} /> : null}
      </View>

      <View style={[styles.content, official && styles.contentOfficial]}>
        {event.kind === 'official' ? (
          <>
            <AppText variant="overline" color="primary">
              ATUALIZAÇÃO OFICIAL
            </AppText>
            <View style={styles.row}>
              <StatusBadge
                label={operationalStatusLabels[event.update.status].label}
                tone={operationalStatusLabels[event.update.status].tone}
              />
            </View>
            {event.update.note ? <AppText variant="bodySmall">{event.update.note}</AppText> : null}
            {event.update.photoUri ? (
              <View style={styles.photo}>
                <PhotoView
                  photo={{ uri: event.update.photoUri, width: null, height: null }}
                  accessibilityLabel="Foto do resgate"
                  rounded="md"
                />
              </View>
            ) : null}
            {organizationId && onOpenOrganization ? (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Abrir perfil de ${event.update.actorName}`}
                onPress={() => onOpenOrganization(organizationId)}
                style={styles.orgLink}
              >
                <AppText variant="caption" color="textSecondary">
                  Organização responsável
                </AppText>
                <View style={styles.orgName}>
                  <AppText variant="bodyMedium" color="primary" style={styles.orgNameText}>
                    {event.update.actorName}
                  </AppText>
                  <Icon name="chevron-forward" size="sm" color="primary" />
                </View>
              </Pressable>
            ) : (
              <AppText variant="caption" color="textSecondary">
                Organização responsável: {event.update.actorName}
              </AppText>
            )}
          </>
        ) : (
          <>
            <AppText variant="overline" color="textSecondary">
              {event.byViewer ? 'SUA OBSERVAÇÃO' : 'OBSERVAÇÃO DE CIDADÃO'}
            </AppText>
            <AppText variant="bodyMedium">{sightingTypeLabels[event.sighting.type].title}</AppText>
            {event.sighting.type === 'not_found' ? (
              <AppText variant="caption" color="textSecondary">
                Não indica resgate, adoção ou atendimento.
              </AppText>
            ) : null}
            {event.sighting.description ? (
              <AppText variant="bodySmall">{event.sighting.description}</AppText>
            ) : null}
            {event.sighting.location?.description ? (
              <View style={styles.row}>
                <Icon name="location-outline" size="sm" color="textSecondary" />
                <AppText variant="caption" color="textSecondary" style={styles.flex}>
                  {event.sighting.location.description}
                </AppText>
              </View>
            ) : null}
            {event.sighting.photo && event.sighting.type !== 'initial_report' ? (
              <View style={styles.photo}>
                <PhotoView photo={event.sighting.photo} accessibilityLabel="Foto do avistamento" rounded="md" />
              </View>
            ) : null}
          </>
        )}
        <AppText variant="caption" color="textSecondary">
          {formatDateTime(event.at)} · {formatRelative(event.at)}
        </AppText>
      </View>
    </View>
  );
}

const MARKER = 28;

const styles = StyleSheet.create({
  item: { flexDirection: 'row', gap: spacing.sm },
  rail: { width: MARKER, alignItems: 'center' },
  marker: {
    width: MARKER,
    height: MARKER,
    borderRadius: MARKER / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerCitizen: { backgroundColor: colors.primarySoft, borderWidth: 1, borderColor: colors.primarySoft },
  markerOfficial: { backgroundColor: colors.primary },
  line: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: spacing.xxs },
  content: {
    flex: 1,
    gap: spacing.xxs,
    paddingBottom: spacing.lg,
  },
  contentOfficial: {
    backgroundColor: colors.primarySubtle,
    borderRadius: radii.md,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  orgLink: { alignSelf: 'flex-start', gap: 2, paddingVertical: spacing.xxs },
  orgName: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  orgNameText: { textDecorationLine: 'underline' },
  flex: { flex: 1 },
  photo: { width: 180, marginTop: spacing.xxs },
});
