import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { AppError } from '@/domain';
import { useSession } from '@/features/auth/SessionProvider';
import { OrganizationSummaryCard } from '@/features/profile/OrganizationProfiles';
import { openAppSettings, requestCurrentLocation, resolveRegistrationCity } from '@/infrastructure/device/location';
import { useServices } from '@/infrastructure/services/ServicesProvider';
import {
  AppText,
  Button,
  Card,
  EmptyState,
  ErrorState,
  FeedbackBanner,
  LoadingState,
  Screen,
  ScreenHeader,
} from '@/shared/components';
import { useAsyncResource } from '@/shared/hooks/useAsyncResource';
import { spacing } from '@/shared/theme';

export function OrganizationsScreen() {
  const router = useRouter();
  const services = useServices();
  const { session, replaceUser } = useSession();
  const user = session?.user;
  const cityId = user?.city?.id ?? null;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AppError | null>(null);

  const organizations = useAsyncResource(
    () => (cityId ? services.organizations.listByCity(cityId) : Promise.resolve({ ok: true as const, value: [] })),
    [services, cityId],
  );

  const captureCity = async () => {
    if (!user || busy) return;
    setBusy(true);
    setError(null);
    const location = await requestCurrentLocation();
    if (!location.ok) {
      setError(location.error);
      setBusy(false);
      return;
    }
    if (!location.value.coordinates) {
      setError({ code: 'validation', message: 'Não foi possível ler a posição deste aparelho.' });
      setBusy(false);
      return;
    }
    const city = await resolveRegistrationCity(location.value.coordinates);
    if (!city.ok) {
      setError(city.error);
      setBusy(false);
      return;
    }
    const saved = await services.profiles.updateCity(user.id, {
      id: city.value.id,
      name: city.value.name,
      stateCode: city.value.stateCode,
    });
    if (!saved.ok) {
      setError(saved.error);
      setBusy(false);
      return;
    }
    replaceUser(saved.value);
    setBusy(false);
  };

  const place = user?.city ? `${user.city.name} — ${user.city.stateCode}` : null;

  return (
    <Screen
      header={<ScreenHeader title="Organizações" subtitle={place ?? 'Da sua cidade'} />}
      refreshing={Boolean(cityId) && organizations.refreshing}
      onRefresh={cityId ? organizations.refresh : undefined}
    >
      <View style={styles.body}>
        {error ? <FeedbackBanner tone="error" message={error.message} /> : null}

        {!user?.city ? (
          <Card>
            <View style={styles.prompt}>
              <AppText variant="cardTitle">Qual é a sua cidade?</AppText>
              <AppText variant="bodySmall" color="textSecondary">
                Para listar as organizações da sua cidade, o app usa sua localização uma vez e salva o município no
                perfil. O registro de um animal continua pedindo o local daquele avistamento.
              </AppText>
              <Button
                label="Usar minha localização"
                icon="location-outline"
                loading={busy}
                loadingLabel="Identificando a cidade…"
                onPress={captureCity}
              />
              {error?.code === 'permission_denied' ? (
                <Button label="Abrir configurações" variant="secondary" onPress={() => void openAppSettings()} />
              ) : null}
            </View>
          </Card>
        ) : organizations.status === 'loading' && !organizations.data ? (
          <LoadingState message="Carregando organizações…" />
        ) : organizations.status === 'error' ? (
          <ErrorState message={organizations.error.message} onRetry={organizations.reload} />
        ) : organizations.data && organizations.data.length > 0 ? (
          <>
            {organizations.data.map((organization) => (
              <OrganizationSummaryCard
                key={organization.id}
                organization={organization}
                onPress={() => router.push({ pathname: '/organizations/[id]', params: { id: organization.id } })}
              />
            ))}
            <Button
              label="Atualizar minha cidade"
              variant="text"
              icon="location-outline"
              loading={busy}
              onPress={captureCity}
            />
            {error?.code === 'permission_denied' ? (
              <Button label="Abrir configurações" variant="secondary" onPress={() => void openAppSettings()} />
            ) : null}
          </>
        ) : (
          <>
            <EmptyState
              icon="business-outline"
              title={`Nenhuma organização em ${user.city.name}`}
              description="Quando uma organização desta cidade criar a conta, ela aparece aqui."
              actionLabel="Atualizar minha cidade"
              onAction={() => void captureCity()}
            />
            {error?.code === 'permission_denied' ? (
              <Button label="Abrir configurações" variant="secondary" onPress={() => void openAppSettings()} />
            ) : null}
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.md },
  prompt: { gap: spacing.md },
});
