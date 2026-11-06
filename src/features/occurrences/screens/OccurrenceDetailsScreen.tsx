import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { getOccurrenceDetails, matchOrganizationByName, type OccurrenceDetails, type OperationalUpdate } from '@/domain';
import { useCurrentUser } from '@/features/auth/SessionProvider';
import { useServices } from '@/infrastructure/services/ServicesProvider';
import {
  AppText,
  Button,
  Card,
  ErrorState,
  FeedbackBanner,
  InfoRow,
  LoadingState,
  PhotoView,
  Screen,
  ScreenHeader,
  SectionHeader,
  StatusBadge,
} from '@/shared/components';
import { useAsyncResource } from '@/shared/hooks/useAsyncResource';
import { spacing } from '@/shared/theme';
import { flash } from '@/shared/utils/flash';
import { formatAccuracy, formatCoordinates, formatDateTime, formatRelative } from '@/shared/utils/format';

import { OccurrenceTimeline } from '../components/OccurrenceTimeline';
import {
  conditionLabels,
  conditionTone,
  describeTraits,
  occurrenceTitle,
  operationalStatusLabels,
} from '../labels';

export function OccurrenceDetailsScreen() {
  const router = useRouter();
  const services = useServices();
  const user = useCurrentUser();
  const { id, origin } = useLocalSearchParams<{ id: string; origin?: string }>();
  const fromMatch = origin === 'match';
  const [feedback, setFeedback] = useState<string | null>(null);

  const details = useAsyncResource(
    () => getOccurrenceDetails(services, id, user.id, user.city?.id ?? null),
    [services, id, user.id, user.city?.id],
    { refetchOnFocus: true },
  );
  const organizations = useAsyncResource(() => services.organizations.listAll(), [services]);

  const organizationIdFor = (update: OperationalUpdate) =>
    update.organizationId ?? matchOrganizationByName(organizations.data ?? [], update.actorName)?.id ?? null;

  useFocusEffect(
    useCallback(() => {
      const message = flash.take(`occurrence:${id}`);
      if (message) setFeedback(message);
    }, [id]),
  );

  const openSighting = () =>
    router.push({
      pathname: '/occurrence/[id]/sighting',
      params: fromMatch ? { id, fromRegistration: '1' } : { id },
    });

  const data = details.data;
  const canAdd = data?.sightingPermission.allowed ?? false;

  const footer =
    data && canAdd ? (
      <View style={styles.footer}>
        <Button
          label={fromMatch ? 'É este: registrar avistamento' : 'Atualizar avistamento'}
          onPress={openSighting}
          icon="eye-outline"
          testID="details-add-sighting"
        />
        {fromMatch ? (
          <Button
            label="Não é este animal"
            accessibilityHint="Volta para a lista de possíveis correspondências."
            onPress={() => router.back()}
            variant="text"
          />
        ) : null}
      </View>
    ) : data && fromMatch ? (
      <Button label="Voltar às correspondências" onPress={() => router.back()} variant="secondary" />
    ) : undefined;

  return (
    <Screen header={<ScreenHeader />} footer={footer} refreshing={details.refreshing} onRefresh={details.refresh}>
      {details.status === 'loading' && !data ? (
        <LoadingState message="Carregando ocorrência…" />
      ) : details.status === 'error' && !data ? (
        <ErrorState message={details.error.message} onRetry={details.reload} />
      ) : data ? (
        <DetailsContent
          details={data}
          fromMatch={fromMatch}
          feedback={feedback}
          onDismissFeedback={() => setFeedback(null)}
          refreshError={details.status === 'error' ? details.error.message : null}
          organizationIdFor={organizationIdFor}
          onOpenOrganization={(organizationId) =>
            router.push({ pathname: '/organizations/[id]', params: { id: organizationId } })
          }
        />
      ) : null}
    </Screen>
  );
}

function DetailsContent({
  details,
  fromMatch,
  feedback,
  onDismissFeedback,
  refreshError,
  organizationIdFor,
  onOpenOrganization,
}: {
  details: OccurrenceDetails;
  fromMatch: boolean;
  feedback: string | null;
  onDismissFeedback: () => void;
  refreshError: string | null;
  organizationIdFor: (update: OperationalUpdate) => string | null;
  onOpenOrganization: (organizationId: string) => void;
}) {
  const { occurrence, timeline, viewerRelation, latestPresence, sightingPermission } = details;
  const title = occurrenceTitle(occurrence);
  const status = operationalStatusLabels[occurrence.operationalStatus];
  const condition = conditionLabels[occurrence.observedCondition];
  const moved = JSON.stringify(occurrence.lastKnownLocation) !== JSON.stringify(occurrence.location);

  const relationLabel =
    viewerRelation === 'author'
      ? 'Registrada por você'
      : viewerRelation === 'contributor'
        ? 'Você avistou este animal'
        : 'Registrada por outro cidadão';

  return (
    <>
      {feedback ? (
        <FeedbackBanner
          tone="success"
          message={feedback}
          action={<Button label="Fechar aviso" onPress={onDismissFeedback} variant="text" compact />}
          testID="details-feedback"
        />
      ) : null}

      {fromMatch ? (
        <FeedbackBanner
          tone="info"
          title="Compare com o animal que você encontrou"
          message="Se for o mesmo, registre um avistamento: as informações serão adicionadas a esta ocorrência e nenhum novo registro será criado."
        />
      ) : null}

      {refreshError ? <FeedbackBanner tone="error" message={refreshError} /> : null}

      <PhotoView photo={occurrence.photo} species={occurrence.species} accessibilityLabel={`Foto de ${title}`} />

      <View style={styles.titleBlock}>
        <AppText variant="screenTitle" accessibilityRole="header">
          {title}
        </AppText>
        <AppText variant="bodySmall" color="textSecondary" selectable>
          Ocorrência {occurrence.id} · {relationLabel}
        </AppText>
        <View style={styles.badges}>
          <StatusBadge label={`Situação oficial: ${status.label}`} tone={status.tone} icon="shield-checkmark-outline" />
          {occurrence.isDemo ? <StatusBadge label="Demonstração" tone="accent" icon="flask-outline" /> : null}
        </View>
      </View>

      {latestPresence?.type === 'not_found' ? (
        <FeedbackBanner
          tone="warning"
          title="Último relato: não encontrado no local"
          message={`Informado ${formatRelative(latestPresence.observedAt)}. Isso não significa que o animal foi resgatado, adotado ou atendido.`}
        />
      ) : null}

      <Card>
        <View style={styles.info}>
          <InfoRow icon="paw-outline" label="Características" value={describeTraits(occurrence)} />
          {occurrence.traits.distinctiveMarks ? (
            <InfoRow icon="finger-print-outline" label="Sinais particulares" value={occurrence.traits.distinctiveMarks} />
          ) : null}
          {occurrence.description ? (
            <InfoRow icon="document-text-outline" label="Descrição" value={occurrence.description} />
          ) : null}
          <InfoRow
            icon="location-outline"
            label="Local do registro"
            value={occurrence.location.description ?? 'Sem referência textual'}
            hint={
              occurrence.location.coordinates
                ? `${formatCoordinates(occurrence.location.coordinates)}${
                    occurrence.location.accuracyMeters !== null
                      ? ` · ${formatAccuracy(occurrence.location.accuracyMeters)}`
                      : ''
                  }`
                : 'Registro sem coordenadas'
            }
          />
          {moved ? (
            <InfoRow
              icon="navigate-outline"
              label="Último local conhecido"
              value={occurrence.lastKnownLocation.description ?? 'Sem referência textual'}
              hint={
                occurrence.lastKnownLocation.coordinates
                  ? formatCoordinates(occurrence.lastKnownLocation.coordinates)
                  : undefined
              }
            />
          ) : null}
          <InfoRow icon="calendar-outline" label="Registrada em" value={formatDateTime(occurrence.createdAt)} />
          <InfoRow
            icon="eye-outline"
            label="Último avistamento"
            value={formatDateTime(occurrence.lastSightedAt)}
            hint={formatRelative(occurrence.lastSightedAt)}
          />
        </View>
      </Card>

      <Card>
        <View style={styles.info}>
          <View style={styles.cardHeader}>
            <AppText variant="cardTitle" style={styles.flex}>
              Condição observada no registro
            </AppText>
            <StatusBadge label={condition.title} tone={conditionTone[occurrence.observedCondition]} />
          </View>
          {occurrence.observedConditionNote ? (
            <AppText variant="bodySmall">{occurrence.observedConditionNote}</AppText>
          ) : null}
          <AppText variant="caption" color="textSecondary">
            Observação feita por um cidadão no momento do registro. Não é um diagnóstico.
          </AppText>
        </View>
      </Card>

      <Card tone="primary">
        <View style={styles.info}>
          <View style={styles.cardHeader}>
            <AppText variant="cardTitle" style={styles.flex}>
              Situação oficial
            </AppText>
            <StatusBadge label={status.label} tone={status.tone} />
          </View>
          <AppText variant="bodySmall">{status.description}</AppText>
          <AppText variant="caption" color="textSecondary">
            Atualizada somente por organizações e protetores autorizados. Avistamentos de cidadãos não alteram esta
            informação.
          </AppText>
        </View>
      </Card>

      {!sightingPermission.allowed ? (
        <FeedbackBanner
          tone="info"
          message="Esta ocorrência foi encerrada pela equipe responsável e não recebe novos avistamentos pelo aplicativo."
        />
      ) : null}

      <SectionHeader title="Histórico" />
      <AppText variant="caption" color="textSecondary" style={styles.historyHint}>
        Do mais recente para o mais antigo · {timeline.length} {timeline.length === 1 ? 'evento' : 'eventos'}
      </AppText>
      <OccurrenceTimeline
        events={timeline}
        organizationIdFor={organizationIdFor}
        onOpenOrganization={onOpenOrganization}
      />
    </>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.xxs },
  titleBlock: { gap: spacing.xxs },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.xs },
  info: { gap: spacing.md },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' },
  flex: { flex: 1 },
  historyHint: { marginTop: -spacing.md },
});
