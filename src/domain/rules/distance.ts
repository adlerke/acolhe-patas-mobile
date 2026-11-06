import { isValidCoordinates, type Coordinates } from '../models';

const EARTH_RADIUS_METERS = 6_371_000;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

const METERS_PER_DEGREE_LATITUDE = 111_320;

/** Retângulo que contém o círculo de `radiusMeters`. A distância exata continua na regra de correspondência. */
export function boundingBox(latitude: number, longitude: number, radiusMeters: number) {
  const latitudeDelta = radiusMeters / METERS_PER_DEGREE_LATITUDE;
  const cosine = Math.cos((latitude * Math.PI) / 180);
  const longitudeDelta = radiusMeters / (METERS_PER_DEGREE_LATITUDE * Math.max(Math.abs(cosine), 0.2));
  return {
    minLat: latitude - latitudeDelta,
    maxLat: latitude + latitudeDelta,
    minLng: longitude - longitudeDelta,
    maxLng: longitude + longitudeDelta,
  };
}

/** Distância em metros (fórmula de Haversine) ou `null` se alguma coordenada for inválida. */
export function distanceInMeters(
  a: Coordinates | null | undefined,
  b: Coordinates | null | undefined,
): number | null {
  if (!isValidCoordinates(a) || !isValidCoordinates(b)) return null;

  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);

  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)));
}
