import type { IdGenerator } from '@/domain';

// Sem caracteres ambíguos (0/O, 1/I/L) para facilitar a leitura do identificador.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

function randomCode(length: number): string {
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return code;
}

/**
 * Identificadores gerados no cliente. Com Firestore, `doc().id` pode substituir
 * estes valores sem impacto nas telas.
 */
export const randomIdGenerator: IdGenerator = {
  occurrenceId: () => `AP-${randomCode(6)}`,
  sightingId: () => `sgt_${Date.now().toString(36)}${randomCode(4).toLowerCase()}`,
  userId: () => `usr_${Date.now().toString(36)}${randomCode(4).toLowerCase()}`,
  abuseReportId: () => `ab_${Date.now().toString(36)}${randomCode(4).toLowerCase()}`,
};
