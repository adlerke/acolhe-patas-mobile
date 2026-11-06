import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { listMyOccurrences, type MyOccurrenceItem } from '@/domain';
import { useCurrentUser } from '@/features/auth/SessionProvider';
import { useServices } from '@/infrastructure/services/ServicesProvider';
import { AppText, ChipGroup, EmptyState, ErrorState, LoadingState } from '@/shared/components';
import { useAsyncResource } from '@/shared/hooks/useAsyncResource';
import { useScrollBottomPadding } from '@/shared/hooks/useScrollBottomPadding';
import { colors, sizes, spacing } from '@/shared/theme';

import { OccurrenceCard } from '../components/OccurrenceCard';

type Filter = 'all' | 'author' | 'contributor';

const FILTERS = [
  { value: 'all' as const, label: 'Todas' },
  { value: 'author' as const, label: 'Registradas por mim' },
  { value: 'contributor' as const, label: 'Avistamentos' },
];

/** Ocorrências registradas pelo usuário ou animais que ele avistou. Não é um feed público. */
export function MyOccurrencesScreen() {
  const router = useRouter();
  const services = useServices();
  const user = useCurrentUser();
  const insets = useSafeAreaInsets();
  const scrollBottomPadding = useScrollBottomPadding();
  const [filter, setFilter] = useState<Filter>('all');

  const list = useAsyncResource(() => listMyOccurrences(services, user.id), [services, user.id], {
    refetchOnFocus: true,
  });

  const items = useMemo(
    () => (list.data ?? []).filter((item) => filter === 'all' || item.relation === filter),
    [list.data, filter],
  );

  const header = (
    <View style={styles.header}>
      <AppText variant="screenTitle" accessibilityRole="header">
        Minhas ocorrências
      </AppText>
      <AppText variant="body" color="textSecondary">
        Registros que você fez e animais que você avistou.
      </AppText>
      <ChipGroup accessibilityLabel="Filtrar ocorrências" options={FILTERS} value={filter} onChange={setFilter} />
    </View>
  );

  const renderBody = () => {
    if (list.status === 'loading' && !list.data) return <LoadingState message="Carregando suas ocorrências…" />;
    if (list.status === 'error' && !list.data) return <ErrorState message={list.error.message} onRetry={list.reload} />;
    return (
      <EmptyState
        icon="folder-open-outline"
        title={filter === 'all' ? 'Nenhuma ocorrência ainda' : 'Nada por aqui neste filtro'}
        description={
          filter === 'contributor'
            ? 'Quando você registrar um avistamento em uma ocorrência de outra pessoa, ela aparecerá aqui.'
            : 'Quando você registrar um animal encontrado, a ocorrência aparecerá aqui.'
        }
        actionLabel="Registrar animal encontrado"
        onAction={() => router.push('/register')}
      />
    );
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <FlatList<MyOccurrenceItem>
        data={list.status === 'error' && !list.data ? [] : items}
        keyExtractor={(item) => item.occurrence.id}
        renderItem={({ item }) => (
          <OccurrenceCard
            occurrence={item.occurrence}
            relation={item.relation}
            onPress={() => router.push({ pathname: '/occurrence/[id]', params: { id: item.occurrence.id } })}
          />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={renderBody()}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={[styles.content, { paddingBottom: scrollBottomPadding }]}
        refreshControl={
          <RefreshControl
            refreshing={list.refreshing}
            onRefresh={list.refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      />
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: {
    paddingHorizontal: spacing.lg,
    width: '100%',
    maxWidth: sizes.contentMaxWidth + spacing.xxxl,
    alignSelf: 'center',
  },
  header: { gap: spacing.sm, paddingTop: spacing.xl, paddingBottom: spacing.sm },
  separator: { height: spacing.sm },
});
