import * as Linking from 'expo-linking';
import * as Location from 'expo-location';
import { Platform } from 'react-native';

import { cityIdFromPlace, fail, ok, type Coordinates, type GeoLocation, type Result } from '@/domain';

const POSITION_TIMEOUT_MS = 15_000;

/** Geocodificação (endereço ↔ coordenadas) não está disponível no navegador. */
export const supportsGeocoding = Platform.OS !== 'web';

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

async function describeCoordinates(coordinates: Coordinates): Promise<string | null> {
  if (!supportsGeocoding) return null;
  try {
    const [address] = await Location.reverseGeocodeAsync(coordinates);
    if (!address) return null;
    const street = [address.street, address.streetNumber].filter(Boolean).join(', ');
    const parts = [street || address.name, address.district, address.city].filter(
      (part): part is string => typeof part === 'string' && part.length > 0,
    );
    return parts.length > 0 ? [...new Set(parts)].join(' — ') : null;
  } catch {
    return null;
  }
}

/**
 * Solicita a posição atual mediante permissão. Se a permissão for negada,
 * devolve erro — nunca uma localização presumida.
 */
export async function requestCurrentLocation(): Promise<Result<GeoLocation>> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      return fail(
        'permission_denied',
        permission.canAskAgain
          ? 'Sem permissão de localização. Você pode tentar novamente ou informar o local manualmente.'
          : 'A permissão de localização está bloqueada. Libere nas configurações do aparelho ou informe o local manualmente.',
      );
    }

    if (Platform.OS !== 'web' && !(await Location.hasServicesEnabledAsync())) {
      return fail('unknown', 'A localização do aparelho está desligada. Ative-a ou informe o local manualmente.');
    }

    const position = await withTimeout(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      POSITION_TIMEOUT_MS,
    );
    const coordinates = { latitude: position.coords.latitude, longitude: position.coords.longitude };

    return ok({
      coordinates,
      description: await describeCoordinates(coordinates),
      accuracyMeters: position.coords.accuracy ?? null,
      source: 'device',
    });
  } catch (cause) {
    return fail(
      'unknown',
      'Não foi possível obter sua localização agora. Tente novamente ou informe o local manualmente.',
      cause,
    );
  }
}

export interface ResolvedCity {
  readonly id: string;
  readonly name: string;
  readonly stateCode: string;
}

/** Município do ponto, no mesmo formato do `cityId` da organização (`estancia-se`). */
export async function resolveRegistrationCity(coordinates: Coordinates): Promise<Result<ResolvedCity>> {
  if (!supportsGeocoding) {
    return fail('validation', 'Não foi possível identificar a cidade deste ponto.');
  }
  try {
    const [address] = await Location.reverseGeocodeAsync(coordinates);
    const city = address?.city || address?.subregion;
    const state = address?.region;
    if (!city || !state) {
      return fail('validation', 'Não foi possível identificar o município deste local. Tente marcar o ponto de novo.');
    }
    const id = cityIdFromPlace(city, state);
    if (!id) {
      return fail('validation', 'Não foi possível identificar o município deste local. Tente marcar o ponto de novo.');
    }
    const stateCode = id.slice(id.lastIndexOf('-') + 1).toUpperCase();
    return ok({ id, name: city, stateCode });
  } catch (cause) {
    return fail('unknown', 'Não foi possível identificar a cidade deste local agora.', cause);
  }
}

/** Converte um endereço digitado em coordenadas (somente Android/iOS). */
export async function geocodeAddress(address: string): Promise<Result<Coordinates>> {
  if (!supportsGeocoding) {
    return fail('unknown', 'A busca por endereço não está disponível nesta plataforma.');
  }
  try {
    const [first] = await Location.geocodeAsync(address);
    if (!first) return fail('not_found', 'Não encontramos coordenadas para este endereço. Revise o texto.');
    return ok({ latitude: first.latitude, longitude: first.longitude });
  } catch (cause) {
    return fail('unknown', 'Não foi possível buscar este endereço agora.', cause);
  }
}

export function openAppSettings(): Promise<void> {
  return Linking.openSettings();
}
