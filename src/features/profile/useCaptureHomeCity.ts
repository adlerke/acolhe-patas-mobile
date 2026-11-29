import { useState } from 'react';

import type { AppError } from '@/domain';
import { useSession } from '@/features/auth/SessionProvider';
import { requestCurrentLocation, resolveRegistrationCity } from '@/infrastructure/device/location';
import { useServices } from '@/infrastructure/services/ServicesProvider';

/** Lê a posição atual, identifica o município e grava a cidade no perfil. */
export function useCaptureHomeCity() {
  const services = useServices();
  const { session, replaceUser } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AppError | null>(null);

  const captureCity = async () => {
    const user = session?.user;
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

  return {
    busy,
    error,
    captureCity,
    permissionDenied: error?.code === 'permission_denied',
  };
}
