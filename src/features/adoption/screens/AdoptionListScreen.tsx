import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, useWindowDimensions, View, type ListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { listAdoptions, type AdoptionProfile, type Species } from '@/domain';
import { useSession } from '@/features/auth/SessionProvider';
import { useCaptureHomeCity } from '@/features/profile/useCaptureHomeCity';
import { openAppSettings } from '@/infrastructure/device/location';
import { useServices } from '@/infrastructure/services/ServicesProvider';
import {
  AppText,
  Button,
  ChipGroup,
  EmptyState,
  ErrorState,
  FeedbackBanner,
  LoadingState,
} from '@/shared/components';
import { useAsyncResource } from '@/shared/hooks/useAsyncResource';
import { useScrollBottomPadding } from '@/shared/hooks/useScrollBottomPadding';
import { colors, sizes, spacing } from '@/shared/theme';

import { AdoptionCard } from '../components/AdoptionCard';

type Filter = 'all' | Species;

const FILTERS = [
  { value: 'all' as const, label: 'Todos' },
  { value: 'dog' as const, label: 'Cães' },
  { value: 'cat' as const, label: 'Gatos' },
];

const LIST_MAX_WIDTH = sizes.contentMaxWidth + spacing.xxxl;
const COLUMN_GAP = spacing.sm;

/** Animais que organizações da cidade liberaram para adoção. */
export function AdoptionListScreen() {
  const router = useRouter();
  const services = useServices();
  const { session } = useSession();
  const insets = useSafeAreaInsets();
  const scrollBottomPadding = useScrollBottomPadding();
  const { width: windowWidth } = useWindowDimensions();
  const [filter, setFilter] = useState<Filter>('all');
  const { busy, error, captureCity, permissionDenied } = useCaptureHomeCity();

  const city = session?.user.city ?? null;
  const cityId = city?.id ?? (services.demo ? 'estancia-se' : null);
  const cityName = city?.name ?? (services.demo ? 'Estância' : null);

  const list = useAsyncResource(() => listAdoptions(services, cityId), [services, cityId], { refetchOnFocus: true });

  const reload = list.reload;
  useEffect(() => {
    if (!services.demo) return;
    return services.demo.subscribe(() => reload());
  }, [services.demo, reload]);

  const items = useMemo(
    () => (list.data ?? []).filter((item) => filter === 'all' || item.species === filter),
    [list.data, filter],
  );

  const columnWidth = Math.floor((Math.min(windowWidth, LIST_MAX_WIDTH) - spacing.lg * 2 - COLUMN_GAP) / 2);

  const open = useCallback(
    (id: string) => router.push({ pathname: '/adoption/[id]', params: { id } }),
    [router],
  );

  const renderItem = useCallback<ListRenderItem<AdoptionProfile>>(
    ({ item }) => <AdoptionCard profile={item} width={columnWidth} onOpen={open} />,
    [columnWidth, open],
  );

  const header = (
    <View style={styles.header}>
      <AppText variant="screenTitle" accessibilityRole="header" style={styles.title}>
        Adoção
      </AppText>
      <AppText variant="body" color="textSecondary">
        {cityName
          ? `Animais resgatados por organizações de ${cityName} esperando um lar.`
          : 'Animais resgatados por organizações da sua cidade esperando um lar.'}
      </AppText>
      {services.demo ? (
        <FeedbackBanner tone="demo" message="Perfis fictícios para demonstração. Os contatos não levam a uma adoção real." />
      ) : null}
      {cityId ? (
        <ChipGroup accessibilityLabel="Filtrar por espécie" options={FILTERS} value={filter} onChange={setFilter} />
      ) : null}
    </View>
  );

  const renderEmpty = () => {
    if (!cityId) {
      return (
        <EmptyState
          icon="location-outline"
          title="Defina sua cidade"
          description="A adoção mostra os animais das organizações da sua cidade. O app usa sua localização uma vez e salva o município."
        >
          <View style={styles.cityActions}>
            {error ? <FeedbackBanner tone="error" message={error.message} /> : null}
            <Button
              label="Usar minha localização"
              icon="location-outline"
              loading={busy}
              loadingLabel="Identificando a cidade…"
              onPress={() => void captureCity()}
            />
            {permissionDenied ? (
              <Button
                label="Abrir configurações"
                variant="secondary"
                onPress={() => void openAppSettings()}
              />
            ) : null}
          </View>
        </EmptyState>
      );
    }
    if (list.status === 'loading' && !list.data) return <LoadingState message="Carregando animais para adoção…" />;
    if (list.status === 'error' && !list.data) return <ErrorState message={list.error.message} onRetry={list.reload} />;
    if (filter !== 'all' && (list.data?.length ?? 0) > 0) {
      return (
        <EmptyState
          icon="paw-outline"
          title="Nenhum animal neste filtro"
          description="Veja todos os animais disponíveis ou escolha outra espécie."
          actionLabel="Ver todos"
          onAction={() => setFilter('all')}
        />
      );
    }
    return (
      <EmptyState
        icon="heart-outline"
        title="Nenhum animal para adoção na sua cidade agora"
        description="Quando uma organização liberar um animal resgatado para adoção, ele aparece aqui."
      />
    );
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <FlatList<AdoptionProfile>
        data={list.status === 'error' && !list.data ? [] : items}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.row}
        ListHeaderComponent={header}
        ListEmptyComponent={renderEmpty()}
        contentContainerStyle={[styles.content, { paddingTop: spacing.md, paddingBottom: scrollBottomPadding }]}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={7}
        removeClippedSubviews
        showsVerticalScrollIndicator={false}
        refreshControl={
          cityId ? (
            <RefreshControl
              refreshing={list.refreshing}
              onRefresh={list.refresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          ) : undefined
        }
      />
    </View>
  );
}

function keyExtractor(item: AdoptionProfile): string {
  return item.id;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    width: '100%',
    maxWidth: LIST_MAX_WIDTH,
    alignSelf: 'center',
    gap: COLUMN_GAP,
  },
  header: { gap: spacing.sm, paddingBottom: spacing.xs },
  title: { paddingTop: spacing.md },
  row: { gap: COLUMN_GAP },
  cityActions: { alignSelf: 'stretch', gap: spacing.sm, width: '100%' },
});
