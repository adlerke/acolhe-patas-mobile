export interface Coordinates {
  readonly latitude: number;
  readonly longitude: number;
}

/** De onde vieram as coordenadas/descrição. Nunca há localização inventada pelo app. */
export type LocationSource = 'device' | 'address' | 'manual';

export interface GeoLocation {
  /** `null` quando o cidadão informou apenas uma referência textual. */
  readonly coordinates: Coordinates | null;
  readonly description: string | null;
  /** Precisão estimada em metros, quando fornecida pelo aparelho. */
  readonly accuracyMeters: number | null;
  readonly source: LocationSource;
}

export function isValidLatitude(value: number): boolean {
  return Number.isFinite(value) && value >= -90 && value <= 90;
}

export function isValidLongitude(value: number): boolean {
  return Number.isFinite(value) && value >= -180 && value <= 180;
}

export function isValidCoordinates(value: Coordinates | null | undefined): value is Coordinates {
  return value != null && isValidLatitude(value.latitude) && isValidLongitude(value.longitude);
}

export function hasUsableLocation(location: GeoLocation | null | undefined): location is GeoLocation {
  if (!location) return false;
  return isValidCoordinates(location.coordinates) || (location.description?.trim().length ?? 0) >= 3;
}
