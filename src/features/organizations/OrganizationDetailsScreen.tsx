import { useLocalSearchParams } from 'expo-router';

import { OrganizationProfileDetails } from '@/features/profile/OrganizationProfiles';
import { useServices } from '@/infrastructure/services/ServicesProvider';
import { ErrorState, LoadingState, Screen, ScreenHeader } from '@/shared/components';
import { useAsyncResource } from '@/shared/hooks/useAsyncResource';

export function OrganizationDetailsScreen() {
  const services = useServices();
  const { id } = useLocalSearchParams<{ id: string }>();
  const organization = useAsyncResource(() => services.organizations.getById(id), [services, id]);

  return (
    <Screen header={<ScreenHeader title="Organização" />}>
      {organization.status === 'loading' && !organization.data ? (
        <LoadingState message="Carregando organização…" />
      ) : organization.status === 'error' || !organization.data ? (
        <ErrorState message={organization.error?.message ?? 'Organização não encontrada.'} onRetry={organization.reload} />
      ) : (
        <OrganizationProfileDetails organization={organization.data} />
      )}
    </Screen>
  );
}
