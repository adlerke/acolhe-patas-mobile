export const LEGAL_DOCUMENT_VERSION = '2026-11-06';

const AUTH_GAP_MS = 3_000;
let lastAuthAttempt = 0;

export function legalPageUrl(page: 'privacidade' | 'termos'): string {
  const base = process.env.EXPO_PUBLIC_LEGAL_BASE_URL ?? 'http://localhost:3000';
  return `${base.replace(/\/$/, '')}/${page}`;
}

export function achievementPageUrl(id: string): string {
  const base = process.env.EXPO_PUBLIC_LEGAL_BASE_URL ?? 'http://localhost:3000';
  return `${base.replace(/\/$/, '')}/conquista/${id}`;
}

/** Intervalo mínimo entre tentativas de login e cadastro no aparelho. */
export function authAttemptAllowed(): boolean {
  const now = Date.now();
  if (now - lastAuthAttempt < AUTH_GAP_MS) return false;
  lastAuthAttempt = now;
  return true;
}
