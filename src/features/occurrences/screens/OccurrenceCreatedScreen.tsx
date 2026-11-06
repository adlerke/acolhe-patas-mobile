import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useServices } from '@/infrastructure/services/ServicesProvider';
import {
  AppText,
  Button,
  Card,
  ErrorState,
  FeedbackBanner,
  Icon,
  InfoRow,
  LoadingState,
  PhotoView,
  Screen,
} from '@/shared/components';
import { useAsyncResource } from '@/shared/hooks/useAsyncResource';
import { colors, radii, spacing } from '@/shared/theme';
import { formatCoordinates, formatDateTime } from '@/shared/utils/format';

import { occurrenceTitle } from '../labels';

/** Exibida somente após o repositório confirmar a gravação (o id vem do resultado). */
export function OccurrenceCreatedScreen() {
  const router = useRouter();
  const { occurrences } = useServices();
  const { id } = useLocalSearchParams<{ id: string }>();
  const occurrence = useAsyncResource(() => occurrences.getById(id), [occurrences, id]);

  const goHome = () => router.dismissTo('/');
  const openDetails = () => router.replace({ pathname: '/occurrence/[id]', params: { id } });

  return (
    <Screen
      footer={
        <View style={styles.footer}>
          <Button label="Ver detalhes da ocorrência" onPress={openDetails} icon="document-text-outline" testID="created-details" />
          <Button label="Voltar ao início" onPress={goHome} variant="text" />
        </View>
      }
    >
      <View style={styles.hero}>
        <View style={styles.check}>
          <Icon name="checkmark" size="hero" color="onPrimary" />
        </View>
        <AppText variant="screenTitle" align="center" accessibilityRole="header">
          Ocorrência registrada
        </AppText>
        <AppText variant="body" color="textSecondary" align="center">
          Obrigado por cuidar. O registro agora pode receber avistamentos de outras pessoas.
        </AppText>
      </View>

      {occurrence.status === 'loading' ? (
        <LoadingState message="Carregando resumo…" />
      ) : occurrence.status === 'error' ? (
        <ErrorState
          title="Registro salvo, mas o resumo não carregou"
          message={occurrence.error.message}
          onRetry={occurrence.reload}
        />
      ) : (
        <Card padded={false}>
          {occurrence.data.photo ? (
            <PhotoView
              photo={occurrence.data.photo}
              species={occurrence.data.species}
              accessibilityLabel={`Foto de ${occurrenceTitle(occurrence.data)}`}
              aspectRatio={16 / 9}
              rounded="none"
            />
          ) : null}
          <View style={styles.summary}>
            <AppText variant="cardTitle">{occurrenceTitle(occurrence.data)}</AppText>
            <InfoRow icon="pricetag-outline" label="Identificador" value={occurrence.data.id} />
            <InfoRow
              icon="location-outline"
              label="Localização informada"
              value={occurrence.data.location.description ?? 'Sem referência textual'}
              hint={
                occurrence.data.location.coordinates
                  ? formatCoordinates(occurrence.data.location.coordinates)
                  : 'Sem coordenadas'
              }
            />
            <InfoRow icon="calendar-outline" label="Registrada em" value={formatDateTime(occurrence.data.createdAt)} />
          </View>
        </Card>
      )}

      <FeedbackBanner
        tone="info"
        message="O registro organiza as informações para organizações e protetores. Ele não aciona resgate automático e o atendimento não é garantido."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.xxs },
  hero: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.xl },
  check: {
    width: 88,
    height: 88,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 6,
    borderColor: colors.accentSoft,
  },
  summary: { padding: spacing.md, gap: spacing.sm },
});
