import type { Occurrence, OccurrenceId, Sighting, UserId } from '../models';
import { canAddSighting, type SightingPermission } from '../rules/occurrenceRules';
import { buildTimeline, latestPresenceReport, type TimelineEvent } from '../rules/timeline';
import { ok, type Result } from '../shared/result';
import type { OccurrenceDeps } from './dependencies';

export type ViewerRelation = 'author' | 'contributor' | 'none';

export interface OccurrenceDetails {
  readonly occurrence: Occurrence;
  readonly timeline: TimelineEvent[];
  readonly sightingPermission: SightingPermission;
  readonly viewerRelation: ViewerRelation;
  readonly latestPresence: Sighting | null;
  readonly citizenEventCount: number;
}

export async function getOccurrenceDetails(
  deps: Pick<OccurrenceDeps, 'occurrences' | 'sightings' | 'operationalUpdates'>,
  occurrenceId: OccurrenceId,
  viewerId: UserId | null,
  cityId: string | null = null,
): Promise<Result<OccurrenceDetails>> {
  const [occurrence, sightings, updates] = await Promise.all([
    deps.occurrences.getById(occurrenceId),
    deps.sightings.listByOccurrence(occurrenceId, cityId),
    deps.operationalUpdates.listByOccurrence(occurrenceId, cityId),
  ]);
  if (!occurrence.ok) return occurrence;
  if (!sightings.ok) return sightings;
  if (!updates.ok) return updates;

  const viewerRelation: ViewerRelation =
    viewerId !== null && occurrence.value.authorId === viewerId
      ? 'author'
      : viewerId !== null && sightings.value.some((s) => s.authorId === viewerId)
        ? 'contributor'
        : 'none';

  return ok({
    occurrence: occurrence.value,
    timeline: buildTimeline(sightings.value, updates.value, viewerId),
    sightingPermission: canAddSighting(occurrence.value),
    viewerRelation,
    latestPresence: latestPresenceReport(sightings.value),
    citizenEventCount: sightings.value.length,
  });
}

export interface MyOccurrenceItem {
  readonly occurrence: Occurrence;
  readonly relation: Exclude<ViewerRelation, 'none'>;
}

/**
 * "Minhas ocorrências": registradas pelo usuário ou animais que ele avistou.
 * Não é um feed público.
 */
export async function listMyOccurrences(
  deps: Pick<OccurrenceDeps, 'occurrences' | 'sightings'>,
  userId: UserId,
): Promise<Result<MyOccurrenceItem[]>> {
  const [authored, mySightings] = await Promise.all([
    deps.occurrences.listByAuthor(userId),
    deps.sightings.listByAuthor(userId),
  ]);
  if (!authored.ok) return authored;
  if (!mySightings.ok) return mySightings;

  const authoredIds = new Set(authored.value.map((o) => o.id));
  const contributedIds = [...new Set(mySightings.value.map((s) => s.occurrenceId))].filter(
    (id) => !authoredIds.has(id),
  );

  let contributed: Occurrence[] = [];
  if (contributedIds.length > 0) {
    const result = await deps.occurrences.listByIds(contributedIds);
    if (!result.ok) return result;
    contributed = result.value;
  }

  const items: MyOccurrenceItem[] = [
    ...authored.value.map((occurrence) => ({ occurrence, relation: 'author' as const })),
    ...contributed.map((occurrence) => ({ occurrence, relation: 'contributor' as const })),
  ];
  return ok(items.sort((a, b) => b.occurrence.updatedAt.localeCompare(a.occurrence.updatedAt)));
}

export interface RecentUpdateItem {
  readonly occurrence: Occurrence;
  readonly event: TimelineEvent;
}

/**
 * Atualizações feitas por outras pessoas ou por equipes autorizadas nas
 * ocorrências do usuário. Usado na Home; não inclui ocorrências de terceiros.
 */
export async function listRecentUpdates(
  deps: Pick<OccurrenceDeps, 'occurrences' | 'sightings' | 'operationalUpdates'>,
  userId: UserId,
  cityId: string | null = null,
  limit = 3,
): Promise<Result<RecentUpdateItem[]>> {
  const mine = await listMyOccurrences(deps, userId);
  if (!mine.ok) return mine;
  if (mine.value.length === 0) return ok([]);

  const ids = mine.value.map((item) => item.occurrence.id);
  const [sightings, updates] = await Promise.all([
    deps.sightings.listByOccurrences(ids, cityId),
    deps.operationalUpdates.listByOccurrences(ids, cityId),
  ]);
  if (!sightings.ok) return sightings;
  if (!updates.ok) return updates;

  const byId = new Map(mine.value.map((item) => [item.occurrence.id, item.occurrence]));
  const fromOthers = sightings.value.filter((s) => s.authorId !== userId && s.type !== 'initial_report');

  return ok(
    buildTimeline(fromOthers, updates.value, userId)
      .slice(0, limit)
      .flatMap((event) => {
        const occurrenceId = event.kind === 'citizen' ? event.sighting.occurrenceId : event.update.occurrenceId;
        const occurrence = byId.get(occurrenceId);
        return occurrence ? [{ occurrence, event }] : [];
      }),
  );
}
