export const LEGAL_DOCUMENT_VERSION = '2026-11-06';

const AUTH_GAP_MS = 3_000;
let lastAuthAttempt = 0;

const LEGAL_BASE_URL = (process.env.EXPO_PUBLIC_LEGAL_BASE_URL ?? 'https://acolhepatas.com').replace(/\/$/, '');

export function legalPageUrl(page: 'privacidade' | 'termos'): string {
  return `${LEGAL_BASE_URL}/${page}`;
}

export function achievementPageUrl(id: string): string {
  return `${LEGAL_BASE_URL}/conquista/${id}`;
}

/** Intervalo mínimo entre tentativas de login e cadastro no aparelho. */
export function authAttemptAllowed(): boolean {
  const now = Date.now();
  if (now - lastAuthAttempt < AUTH_GAP_MS) return false;
  lastAuthAttempt = now;
  return true;
}
