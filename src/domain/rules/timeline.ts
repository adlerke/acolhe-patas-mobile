import type { OperationalUpdate, Sighting, UserId } from '../models';

/**
 * Linha do tempo de uma ocorrência. Observações de cidadãos e atualizações
 * oficiais ficam em tipos distintos para que a interface nunca as confunda.
 */
export type TimelineEvent =
  | {
      readonly kind: 'citizen';
      readonly id: string;
      readonly at: string;
      readonly sighting: Sighting;
      readonly byViewer: boolean;
    }
  | {
      readonly kind: 'official';
      readonly id: string;
      readonly at: string;
      readonly update: OperationalUpdate;
    };

/** Eventos do mais recente para o mais antigo. Nenhum evento é descartado ou mesclado. */
export function buildTimeline(
  sightings: readonly Sighting[],
  updates: readonly OperationalUpdate[],
  viewerId: UserId | null,
): TimelineEvent[] {
  const events: TimelineEvent[] = [
    ...sightings.map<TimelineEvent>((sighting) => ({
      kind: 'citizen',
      id: `s:${sighting.id}`,
      at: sighting.observedAt,
      sighting,
      byViewer: viewerId !== null && sighting.authorId === viewerId,
    })),
    ...updates.map<TimelineEvent>((update) => ({
      kind: 'official',
      id: `o:${update.id}`,
      at: update.createdAt,
      update,
    })),
  ];

  return events.sort((a, b) => (a.at === b.at ? a.id.localeCompare(b.id) : b.at.localeCompare(a.at)));
}

/** Última observação de presença feita por cidadãos (excluindo o registro inicial). */
export function latestPresenceReport(sightings: readonly Sighting[]): Sighting | null {
  return (
    [...sightings]
      .filter((s) => s.type !== 'initial_report')
      .sort((a, b) => b.observedAt.localeCompare(a.observedAt))[0] ?? null
  );
}
