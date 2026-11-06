import type { Coordinates } from '@/domain';

const pad = (value: number) => String(value).padStart(2, '0');

export function formatDate(iso: string): string {
  const date = new Date(iso);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function formatTime(iso: string): string {
  const date = new Date(iso);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} às ${formatTime(iso)}`;
}

/** Tempo relativo em português; para datas antigas, cai para a data completa. */
export function formatRelative(iso: string, now: Date = new Date()): string {
  const diffMs = now.getTime() - new Date(iso).getTime();
  const minutes = Math.round(diffMs / 60_000);
  if (minutes < 1) return 'agora mesmo';
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'ontem';
  if (days < 30) return `há ${days} dias`;
  return `em ${formatDate(iso)}`;
}

export function formatDistance(meters: number): string {
  if (meters < 50) return 'menos de 50 m';
  if (meters < 1_000) return `${Math.round(meters / 10) * 10} m`;
  const km = meters / 1_000;
  return `${km < 10 ? km.toFixed(1).replace('.', ',') : Math.round(km)} km`;
}

/** Ex.: +5511987654321 → (11) 98765-4321 */
export function formatBrazilMobilePhone(e164: string): string {
  const digits = e164.replace(/\D/g, '');
  const local = digits.length >= 11 ? digits.slice(-11) : digits;
  if (local.length !== 11) return e164;
  return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
}

/** Máscara parcial enquanto o usuário digita (somente dígitos). */
export function maskBrazilMobileInput(digitsOnly: string): string {
  const d = digitsOnly.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function formatCoordinates(coordinates: Coordinates): string {
  return `${coordinates.latitude.toFixed(5)}, ${coordinates.longitude.toFixed(5)}`;
}

export function formatAccuracy(meters: number): string {
  return `precisão aproximada de ${Math.max(1, Math.round(meters))} m`;
}

/** Aceita vírgula ou ponto como separador decimal. */
export function parseDecimal(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  if (normalized.length === 0 || !/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}
