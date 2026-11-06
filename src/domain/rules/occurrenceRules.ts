import {
  INITIAL_OPERATIONAL_STATUS,
  isFinishedStatus,
  isPositiveSighting,
  isValidCoordinates,
  speciesUsesSize,
  type NewOccurrenceInput,
  type NewSightingInput,
  type Occurrence,
  type Sighting,
  type UserId,
} from '../models';

export interface BuildContext {
  readonly now: Date;
  readonly occurrenceId: string;
  readonly sightingId: string;
}

/** Cria a ocorrência e o evento inicial vinculado a ela. */
export function buildNewOccurrence(
  input: NewOccurrenceInput,
  authorId: UserId,
  context: BuildContext,
): { occurrence: Occurrence; initialSighting: Sighting } {
  const timestamp = context.now.toISOString();
  const traits = speciesUsesSize(input.species) ? input.traits : { ...input.traits, size: null };

  const occurrence: Occurrence = {
    id: context.occurrenceId,
    species: input.species,
    photo: input.photo,
    traits,
    description: input.description,
    location: input.location,
    lastKnownLocation: input.location,
    observedCondition: input.observedCondition,
    observedConditionNote: input.observedConditionNote,
    authorId,
    createdAt: timestamp,
    lastSightedAt: timestamp,
    // Toda ocorrência nasce sem avaliação oficial; o cidadão não escolhe este valor.
    operationalStatus: INITIAL_OPERATIONAL_STATUS,
    updatedAt: timestamp,
    isDemo: false,
  };

  const initialSighting: Sighting = {
    id: context.sightingId,
    occurrenceId: occurrence.id,
    authorId,
    type: 'initial_report',
    observedAt: timestamp,
    location: input.location,
    description: input.description,
    photo: input.photo,
    createdAt: timestamp,
  };

  return { occurrence, initialSighting };
}

export type SightingPermission =
  | { readonly allowed: true }
  | { readonly allowed: false; readonly reason: 'occurrence_closed' };

/** Ocorrências encerradas oficialmente não recebem novos avistamentos pelo app. */
export function canAddSighting(occurrence: Occurrence): SightingPermission {
  if (isFinishedStatus(occurrence.operationalStatus)) return { allowed: false, reason: 'occurrence_closed' };
  return { allowed: true };
}

export function buildSighting(
  input: NewSightingInput,
  authorId: UserId,
  context: { readonly now: Date; readonly sightingId: string },
): Sighting {
  return {
    id: context.sightingId,
    occurrenceId: input.occurrenceId,
    authorId,
    type: input.type,
    observedAt: input.observedAt,
    location: input.location,
    description: input.description,
    photo: input.photo,
    createdAt: context.now.toISOString(),
  };
}

function laterOf(a: string, b: string): string {
  return a >= b ? a : b;
}

/**
 * Reflexo de um novo avistamento na ocorrência. Altera somente datas e o último
 * local conhecido — nunca o estado operacional, a condição observada original
 * ou qualquer outro dado do registro.
 */
export function applySightingToOccurrence(occurrence: Occurrence, sighting: Sighting): Occurrence {
  if (sighting.occurrenceId !== occurrence.id) {
    throw new Error('O avistamento não pertence a esta ocorrência.');
  }

  let { lastSightedAt, lastKnownLocation } = occurrence;

  if (isPositiveSighting(sighting.type)) {
    const isMostRecent = sighting.observedAt >= occurrence.lastSightedAt;
    lastSightedAt = laterOf(occurrence.lastSightedAt, sighting.observedAt);
    if (isMostRecent && sighting.location && isValidCoordinates(sighting.location.coordinates)) {
      lastKnownLocation = sighting.location;
    }
  }

  return {
    ...occurrence,
    lastSightedAt,
    lastKnownLocation,
    updatedAt: laterOf(occurrence.updatedAt, sighting.createdAt),
    operationalStatus: occurrence.operationalStatus,
  };
}
