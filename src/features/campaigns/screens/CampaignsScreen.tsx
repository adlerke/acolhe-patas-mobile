import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { FlatList, RefreshControl, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { listActiveCampaigns } from '@/domain';
import { useSession } from '@/features/auth/SessionProvider';
import { useServices } from '@/infrastructure/services/ServicesProvider';
import { EmptyState, ErrorState, FeedbackBanner, LoadingState, ScreenHeader } from '@/shared/components';
import { useAsyncResource } from '@/shared/hooks/useAsyncResource';
import { useScrollBottomPadding } from '@/shared/hooks/useScrollBottomPadding';
import { colors, sizes, spacing } from '@/shared/theme';

import { CampaignCard } from '../components/CampaignCard';

const pageWidth: ViewStyle = {
  width: '100%',
  maxWidth: sizes.contentMaxWidth,
  alignSelf: 'center',
  paddingHorizontal: spacing.lg,
};

export function CampaignsScreen() {
  const router = useRouter();
  const services = useServices();
  const { session } = useSession();
  const insets = useSafeAreaInsets();
  const scrollBottomPadding = useScrollBottomPadding();
  const cityId = session?.user.city?.id ?? (services.demo ? 'estancia-se' : null);
  const list = useAsyncResource(() => listActiveCampaigns(services, cityId), [services, cityId], { refetchOnFocus: true });

  const reloadCampaigns = list.reload;
  useEffect(() => {
    if (!services.demo) return;
    return services.demo.subscribe(() => reloadCampaigns());
  }, [services.demo, reloadCampaigns]);

  const header = (
    <View style={styles.header}>
      <ScreenHeader
        padded={false}
        showBack={router.canGoBack()}
        title="Campanhas"
        subtitle="Vacinação, castração e outras ações divulgadas pela prefeitura ou parceiros."
      />
      {services.demo ? (
        <FeedbackBanner
          tone="demo"
          message="Conteúdo fictício que simula uma API. Os banners, textos e datas são apenas para demonstração."
        />
      ) : null}
    </View>
  );

  if (list.status === 'loading' && !list.data) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={pageWidth}>{header}</View>
        <LoadingState message="Carregando campanhas…" />
      </View>
    );
  }

  if (list.status === 'error' && !list.data) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={pageWidth}>{header}</View>
        <ErrorState message={list.error.message} onRetry={list.reload} />
      </View>
    );
  }

  const items = list.data ?? [];
  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={<View style={pageWidth}>{header}</View>}
        ListEmptyComponent={
          <View style={pageWidth}>
            <EmptyState
              icon="megaphone-outline"
              title="Nenhuma campanha ativa"
              description="Quando houver vacinação, castração ou outras ações disponíveis, elas aparecerão aqui."
              actionLabel="Voltar ao início"
              onAction={() => router.dismissTo('/')}
            />
          </View>
        }
        renderItem={({ item }) => (
          <View style={pageWidth}>
            <CampaignCard
              campaign={item}
              onPress={() => router.push({ pathname: '/campaigns/[id]', params: { id: item.id } })}
            />
          </View>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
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

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { gap: spacing.md, paddingBottom: spacing.md },
  content: { flexGrow: 1 },
  separator: { height: spacing.lg },
});
