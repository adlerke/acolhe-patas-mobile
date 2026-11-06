import type { OccurrenceId } from './occurrence';

/**
 * Estado oficial do atendimento. O cidadão só cria o registro; a organização
 * muda o restante no painel. Os mesmos valores ficam gravados no Firestore.
 */
export const OPERATIONAL_STATUSES = [
  'registered',
  'in_analysis',
  'in_triage',
  'in_care',
  'closed',
  'cancelled',
  'rescued',
] as const;
export type OperationalStatus = (typeof OPERATIONAL_STATUSES)[number];

export const INITIAL_OPERATIONAL_STATUS: OperationalStatus = 'registered';

export function isFinishedStatus(status: OperationalStatus): boolean {
  return status === 'closed' || status === 'cancelled' || status === 'rescued';
}

export type OperationalActorRole = 'organization' | 'authorized_protector';

export interface OperationalUpdate {
  readonly id: string;
  readonly occurrenceId: OccurrenceId;
  readonly status: OperationalStatus;
  readonly note: string | null;
  /** Foto do resgate. Ausente nas atualizações antigas. */
  readonly photoUri?: string | null;
  readonly actorRole: OperationalActorRole;
  /** Nome público da organização/equipe. Nunca dados pessoais do responsável. */
  readonly actorName: string;
  /** Id da organização, quando a atualização foi gravada com ele. */
  readonly organizationId: string | null;
  readonly createdAt: string;
}
