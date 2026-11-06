import type { ZodError } from 'zod';

import type { NewOccurrenceInput, Occurrence, UserId } from '../models';
import { rankPossibleMatches, STATUSES_EXCLUDED_FROM_MATCHING, type PossibleMatch } from '../rules/matching';
import { buildNewOccurrence } from '../rules/occurrenceRules';
import { fail, ok, type Result } from '../shared/result';
import { registrationSchema, type RegistrationFormValues } from '../validation/schemas';
import type { OccurrenceDeps } from './dependencies';

export function firstIssueMessage(error: ZodError): string {
  return error.issues[0]?.message ?? 'Revise os dados informados.';
}

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** Converte os valores do formulário em dados de domínio, validando os obrigatórios. */
export function toNewOccurrenceInput(values: RegistrationFormValues): Result<NewOccurrenceInput> {
  const parsed = registrationSchema.safeParse(values);
  if (!parsed.success) return fail('validation', firstIssueMessage(parsed.error));

  const data = parsed.data;
  if (data.species === null || data.location === null || data.condition === null) {
    return fail('validation', 'Revise os campos obrigatórios do cadastro.');
  }

  return ok({
    species: data.species,
    photo: data.photo,
    traits: {
      colors: data.colors,
      size: data.size,
      coat: data.coat,
      ageGroup: data.ageGroup,
      hasCollar: data.hasCollar,
      distinctiveMarks: emptyToNull(data.distinctiveMarks),
    },
    description: emptyToNull(data.description),
    location: {
      ...data.location,
      description: data.location.description === null ? null : emptyToNull(data.location.description),
    },
    observedCondition: data.condition,
    observedConditionNote: emptyToNull(data.conditionNote),
  });
}

/**
 * Etapa final do cadastro: busca registros que possivelmente correspondem ao
 * mesmo animal. Não cria nada e não decide pelo cidadão.
 */
export async function findPossibleMatches(
  deps: Pick<OccurrenceDeps, 'occurrences'>,
  values: RegistrationFormValues,
): Promise<Result<PossibleMatch[]>> {
  const input = toNewOccurrenceInput(values);
  if (!input.ok) return input;

  const candidates = await deps.occurrences.listMatchCandidates({
    species: input.value.species,
    excludeStatuses: STATUSES_EXCLUDED_FROM_MATCHING,
    coordinates: input.value.location.coordinates,
  });
  if (!candidates.ok) return candidates;

  return ok(
    rankPossibleMatches(
      { species: input.value.species, traits: input.value.traits, location: input.value.location },
      candidates.value,
    ),
  );
}

/** Cria uma nova ocorrência após o cidadão confirmar que nenhuma correspondência serve. */
export async function createOccurrence(
  deps: OccurrenceDeps,
  values: RegistrationFormValues,
  authorId: UserId,
): Promise<Result<Occurrence>> {
  const input = toNewOccurrenceInput(values);
  if (!input.ok) return input;

  const occurrenceId = deps.ids.occurrenceId();
  let photo = input.value.photo;

  if (photo) {
    const stored = await deps.media.persistPhoto(photo, { kind: 'occurrence', id: occurrenceId });
    if (!stored.ok) return stored;
    photo = stored.value;
  }

  const { occurrence, initialSighting } = buildNewOccurrence({ ...input.value, photo }, authorId, {
    now: deps.clock.now(),
    occurrenceId,
    sightingId: deps.ids.sightingId(),
  });

  return deps.occurrences.createWithInitialSighting(occurrence, initialSighting);
}
