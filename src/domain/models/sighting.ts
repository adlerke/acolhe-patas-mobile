import type { GeoLocation } from './location';
import type { OccurrenceId } from './occurrence';
import type { PhotoRef } from './photo';
import type { UserId } from './user';

/**
 * - `initial_report`: evento criado junto com a ocorrência.
 * - `still_present`: o animal continua no local informado.
 * - `seen_again`: o animal foi visto novamente (possivelmente em outro local).
 * - `not_found`: o animal não foi mais encontrado. Não significa resgate, adoção ou atendimento.
 */
export const SIGHTING_TYPES = ['initial_report', 'still_present', 'seen_again', 'not_found'] as const;
export type SightingType = (typeof SIGHTING_TYPES)[number];

/** Tipos que o cidadão pode escolher ao atualizar uma ocorrência existente. */
export const CITIZEN_SIGHTING_TYPES = ['still_present', 'seen_again', 'not_found'] as const;
export type CitizenSightingType = (typeof CITIZEN_SIGHTING_TYPES)[number];

export type SightingId = string;

export interface Sighting {
  readonly id: SightingId;
  readonly occurrenceId: OccurrenceId;
  readonly authorId: UserId;
  readonly type: SightingType;
  /** Momento em que o cidadão observou (ou procurou) o animal. */
  readonly observedAt: string;
  readonly location: GeoLocation | null;
  readonly description: string | null;
  readonly photo: PhotoRef | null;
  /** Momento em que o registro foi gravado. */
  readonly createdAt: string;
}

export interface NewSightingInput {
  readonly occurrenceId: OccurrenceId;
  readonly type: CitizenSightingType;
  readonly observedAt: string;
  readonly location: GeoLocation | null;
  readonly description: string | null;
  readonly photo: PhotoRef | null;
}

export function isPositiveSighting(type: SightingType): boolean {
  return type !== 'not_found';
}
