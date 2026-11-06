import type { OccurrenceId, Sighting, UserId } from '../models';
import { buildSighting, canAddSighting } from '../rules/occurrenceRules';
import { fail, type Result } from '../shared/result';
import { sightingFormSchema, type SightingFormValues } from '../validation/schemas';
import type { OccurrenceDeps } from './dependencies';
import { firstIssueMessage } from './registration';

/**
 * Registra um novo evento vinculado a uma ocorrência existente. O histórico
 * anterior é preservado e o estado operacional não é alterado.
 */
export async function registerSighting(
  deps: OccurrenceDeps,
  occurrenceId: OccurrenceId,
  values: SightingFormValues,
  authorId: UserId,
): Promise<Result<Sighting>> {
  const parsed = sightingFormSchema.safeParse(values);
  if (!parsed.success) return fail('validation', firstIssueMessage(parsed.error));
  const data = parsed.data;
  if (data.type === null) return fail('validation', 'Escolha o que você observou.');

  const occurrence = await deps.occurrences.getById(occurrenceId);
  if (!occurrence.ok) return occurrence;

  const permission = canAddSighting(occurrence.value);
  if (!permission.allowed) {
    return fail(
      'forbidden',
      'Esta ocorrência foi encerrada pela equipe responsável e não recebe novos avistamentos pelo aplicativo.',
    );
  }

  const sightingId = deps.ids.sightingId();
  let photo = data.photo;
  if (photo) {
    const stored = await deps.media.persistPhoto(photo, { kind: 'sighting', id: sightingId });
    if (!stored.ok) return stored;
    photo = stored.value;
  }

  const now = deps.clock.now();
  const description = data.description.trim();
  const sighting = buildSighting(
    {
      occurrenceId,
      type: data.type,
      observedAt: now.toISOString(),
      location: data.location,
      description: description.length > 0 ? description : null,
      photo,
    },
    authorId,
    { now, sightingId },
  );

  return deps.sightings.add(sighting);
}
