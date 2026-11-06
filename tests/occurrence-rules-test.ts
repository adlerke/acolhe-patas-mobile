import {
  applySightingToOccurrence,
  buildNewOccurrence,
  canAddSighting,
  INITIAL_OPERATIONAL_STATUS,
  type NewOccurrenceInput,
  type Occurrence,
  type Sighting,
} from '@/domain';

const now = new Date('2026-10-13T20:00:00.000Z');

const input: NewOccurrenceInput = {
  species: 'cat',
  photo: null,
  traits: {
    colors: ['orange'],
    size: 'large',
    coat: 'short',
    ageGroup: 'young',
    hasCollar: false,
    distinctiveMarks: null,
  },
  description: 'Filhote laranja',
  location: {
    coordinates: null,
    description: 'Em frente à floricultura',
    accuracyMeters: null,
    source: 'manual',
  },
  observedCondition: 'needs_help',
  observedConditionNote: null,
};

describe('buildNewOccurrence', () => {
  it('nasce como registered, com avistamento inicial, e zera porte de gato', () => {
    const { occurrence, initialSighting } = buildNewOccurrence(input, 'usr_demo_ana', {
      now,
      occurrenceId: 'AP-NEW001',
      sightingId: 'sgt_new_1',
    });
    expect(occurrence.operationalStatus).toBe(INITIAL_OPERATIONAL_STATUS);
    expect(occurrence.operationalStatus).toBe('registered');
    expect(occurrence.traits.size).toBeNull();
    expect(initialSighting.type).toBe('initial_report');
    expect(initialSighting.occurrenceId).toBe(occurrence.id);
    expect(initialSighting.authorId).toBe(occurrence.authorId);
  });
});

describe('avistamentos', () => {
  const { occurrence } = buildNewOccurrence(input, 'usr_demo_ana', {
    now,
    occurrenceId: 'AP-NEW001',
    sightingId: 'sgt_new_1',
  });

  function sighting(overrides: Partial<Sighting>): Sighting {
    return {
      id: 'sgt_2',
      occurrenceId: occurrence.id,
      authorId: 'usr_other',
      type: 'still_present',
      observedAt: '2026-10-14T10:00:00.000Z',
      location: occurrence.location,
      description: 'Continua no mesmo lugar',
      photo: null,
      createdAt: '2026-10-14T10:00:00.000Z',
      ...overrides,
    };
  }

  it('acrescenta evento sem reescrever o histórico nem o status oficial', () => {
    const later = applySightingToOccurrence(occurrence, sighting({ type: 'seen_again' }));
    expect(later.operationalStatus).toBe(occurrence.operationalStatus);
    expect(later.observedCondition).toBe(occurrence.observedCondition);
    expect(later.createdAt).toBe(occurrence.createdAt);
    expect(later.lastSightedAt).toBe('2026-10-14T10:00:00.000Z');
    expect(later.description).toBe(occurrence.description);
  });

  it('não trata ausência como resgate: not_found não muda o último local', () => {
    const nextLocation = {
      coordinates: { latitude: -23.57, longitude: -46.63 },
      description: 'outro lugar',
      accuracyMeters: null,
      source: 'manual' as const,
    };
    const later = applySightingToOccurrence(
      occurrence,
      sighting({ type: 'not_found', location: nextLocation }),
    );
    expect(later.lastKnownLocation).toEqual(occurrence.lastKnownLocation);
    expect(later.operationalStatus).toBe('registered');
  });

  it('bloqueia avistamento em ocorrência encerrada', () => {
    const closed: Occurrence = { ...occurrence, operationalStatus: 'closed' };
    expect(canAddSighting(closed)).toEqual({ allowed: false, reason: 'occurrence_closed' });
    expect(canAddSighting(occurrence).allowed).toBe(true);
  });
});
