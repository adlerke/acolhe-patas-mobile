import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { createOccurrence, findPossibleMatches } from '@/domain';
import { useCurrentUser } from '@/features/auth/SessionProvider';
import { useServices } from '@/infrastructure/services/ServicesProvider';
import {
  AppText,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  FeedbackBanner,
  LoadingState,
} from '@/shared/components';
import { useAsyncResource } from '@/shared/hooks/useAsyncResource';
import { spacing } from '@/shared/theme';

import { MatchCard } from '../../components/MatchCard';
import { useRegistrationDraft } from '../RegistrationDraftProvider';
import { RegistrationStepLayout } from '../RegistrationStepLayout';

/**
 * Etapa final: possíveis correspondências. É o único ponto do app em que a
 * verificação de duplicidade acontece.
 */
export function MatchesStep() {
  const router = useRouter();
  const services = useServices();
  const user = useCurrentUser();
  const draft = useRegistrationDraft();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const watchedValues = useWatch({ control: draft.form.control });
  const matchInputKey = useMemo(() => JSON.stringify(watchedValues), [watchedValues]);
  const matches = useAsyncResource(
    () => findPossibleMatches(services, draft.form.getValues()),
    [services, matchInputKey],
  );

  const create = async () => {
    setCreating(true);
    setCreateError(null);
    const result = await createOccurrence(services, draft.form.getValues(), user.id);
    setCreating(false);
    setConfirmOpen(false);
    if (!result.ok) {
      setCreateError(result.error.message);
      return;
    }
    router.replace({ pathname: '/occurrence/[id]/created', params: { id: result.value.id } });
    draft.discard();
  };

  const hasMatches = matches.status === 'success' && matches.data.length > 0;
  const noMatches = matches.status === 'success' && matches.data.length === 0;

  const footer =
    matches.status !== 'success' ? undefined : (
      <View style={styles.footer}>
        {createError ? <FeedbackBanner tone="error" message={createError} testID="create-error" /> : null}
        {hasMatches ? (
          <Button
            label={createError ? 'Tentar criar novamente' : 'Nenhum corresponde'}
            onPress={() => (createError ? create() : setConfirmOpen(true))}
            loading={creating}
            loadingLabel="Salvando…"
            variant={createError ? 'primary' : 'secondary'}
            testID="matches-none"
          />
        ) : (
          <Button
            label={createError ? 'Tentar novamente' : 'Concluir cadastro'}
            onPress={create}
            loading={creating}
            loadingLabel="Salvando…"
            icon="checkmark"
            testID="matches-finish"
          />
        )}
      </View>
    );

  return (
    <RegistrationStepLayout
      step={5}
      title={noMatches ? 'Nenhum registro semelhante' : 'Este animal já foi registrado?'}
      subtitle={
        noMatches
          ? 'Não encontramos registros parecidos com as informações que você enviou.'
          : 'Encontramos registros que podem ser do mesmo animal. Compare com atenção.'
      }
      footer={footer}
    >
      {matches.status === 'loading' ? (
        <LoadingState message="Procurando registros semelhantes…" />
      ) : matches.status === 'error' ? (
        <ErrorState
          title="Não foi possível verificar"
          message={`${matches.error.message} Seus dados continuam salvos neste cadastro.`}
          onRetry={matches.reload}
        />
      ) : noMatches ? (
        <EmptyState
          icon="checkmark-done-outline"
          title="Tudo certo para concluir"
          description="Ao concluir, uma nova ocorrência será criada e poderá receber avistamentos de outras pessoas."
        />
      ) : (
        <View style={styles.list}>
          <FeedbackBanner
            tone="info"
            message="Uma possível correspondência não confirma que é o mesmo animal. Compare foto, cores e local antes de decidir."
          />
          <AppText variant="caption" color="textSecondary">
            {matches.data.length === 1 ? '1 possível correspondência' : `${matches.data.length} possíveis correspondências`}
          </AppText>
          {matches.data.map((match) => (
            <MatchCard
              key={match.occurrence.id}
              match={match}
              onSelect={() =>
                router.push({
                  pathname: '/occurrence/[id]',
                  params: { id: match.occurrence.id, origin: 'match' },
                })
              }
            />
          ))}
        </View>
      )}

      <ConfirmDialog
        visible={confirmOpen}
        title="Criar novo registro?"
        message="Confirme que nenhum dos registros apresentados é o animal que você encontrou. Uma nova ocorrência será criada."
        confirmLabel="Confirmar novo registro"
        cancelLabel="Voltar e comparar"
        loading={creating}
        onConfirm={create}
        onCancel={() => setConfirmOpen(false)}
      />
    </RegistrationStepLayout>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  footer: { gap: spacing.sm },
});
