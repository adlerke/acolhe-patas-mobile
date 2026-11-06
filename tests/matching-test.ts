import { boundingBox, distanceInMeters, findPossibleMatches, rankPossibleMatches, type Occurrence, type PhysicalTraits } from '@/domain';

import { createTestServices, registration } from './helpers';

const traits = (overrides: Partial<PhysicalTraits> = {}): PhysicalTraits => ({
  colors: ['caramel'],
  size: 'medium',
  coat: 'short',
  ageGroup: 'adult',
  hasCollar: false,
  distinctiveMarks: null,
  ...overrides,
});

function fakeOccurrence(overrides: Partial<Occurrence>): Occurrence {
  const now = '2026-10-13T20:00:00.000Z';
  return {
    id: 'AP-FAKE',
    species: 'dog',
    photo: null,
    traits: traits(),
    description: null,
    location: {
      coordinates: { latitude: -23.5717, longitude: -46.6297 },
      description: null,
      accuracyMeters: 10,
      source: 'device',
    },
    lastKnownLocation: {
      coordinates: { latitude: -23.5717, longitude: -46.6297 },
      description: null,
      accuracyMeters: 10,
      source: 'device',
    },
    observedCondition: 'needs_help',
    observedConditionNote: null,
    authorId: 'usr_x',
    createdAt: now,
    lastSightedAt: now,
    operationalStatus: 'registered',
    updatedAt: now,
    isDemo: true,
    ...overrides,
  };
}

describe('rankPossibleMatches', () => {
  const origin = {
    coordinates: { latitude: -23.5717, longitude: -46.6297 },
    description: null,
    accuracyMeters: null,
    source: 'manual' as const,
  };

  it('prioriza o registro mais próximo quando as características coincidem', () => {
    const close = fakeOccurrence({
      id: 'close',
      location: { ...origin, coordinates: { latitude: -23.5721, longitude: -46.6301 } },
      lastKnownLocation: { ...origin, coordinates: { latitude: -23.5721, longitude: -46.6301 } },
    });
    const farther = fakeOccurrence({
      id: 'farther',
      location: { ...origin, coordinates: { latitude: -23.56855, longitude: -46.6297 } },
      lastKnownLocation: { ...origin, coordinates: { latitude: -23.56855, longitude: -46.6297 } },
    });
    const ranked = rankPossibleMatches({ species: 'dog', traits: traits(), location: origin }, [farther, close]);
    expect(ranked.map((match) => match.occurrence.id)).toEqual(['close', 'farther']);
    expect(ranked[0]?.distanceMeters).not.toBeNull();
    expect(ranked[0]!.distanceMeters!).toBeLessThan(ranked[1]!.distanceMeters!);
  });

  it('ainda sugere registros próximos quando as cores divergem', () => {
    const black = fakeOccurrence({ id: 'black', traits: traits({ colors: ['black'] }) });
    const ranked = rankPossibleMatches({ species: 'dog', traits: traits({ colors: ['caramel'] }), location: origin }, [
      black,
    ]);
    expect(ranked).toHaveLength(1);
    expect(ranked[0]?.reasons).not.toContain('similar_colors');
  });

  it('exclui registros muito distantes', () => {
    const rioLocation = {
      coordinates: { latitude: -22.9068, longitude: -43.1729 },
      description: 'outra cidade',
      accuracyMeters: 20,
      source: 'device' as const,
    };
    const rio = fakeOccurrence({
      id: 'AP-DEM007',
      species: 'cat',
      traits: traits({ colors: ['gray'], size: null, coat: 'long' }),
      location: rioLocation,
      lastKnownLocation: rioLocation,
    });
    const ranked = rankPossibleMatches(
      {
        species: 'cat',
        traits: traits({ colors: ['gray'], size: null }),
        location: origin,
      },
      [rio],
    );
    expect(ranked).toHaveLength(0);
  });

  it('exclui ocorrências encerradas', () => {
    const closed = fakeOccurrence({ id: 'AP-DEM005', operationalStatus: 'closed' });
    const ranked = rankPossibleMatches({ species: 'dog', traits: traits(), location: origin }, [closed]);
    expect(ranked).toHaveLength(0);
  });

  it('não sugere registro sem coordenadas, porque o raio de 400 m não pode ser conferido', () => {
    const withoutCoords = fakeOccurrence({
      id: 'AP-DEM004',
      species: 'cat',
      traits: traits({ colors: ['orange'], size: null, ageGroup: 'young' }),
      location: {
        coordinates: null,
        description: 'Em frente a uma floricultura',
        accuracyMeters: null,
        source: 'manual',
      },
      lastKnownLocation: {
        coordinates: null,
        description: 'Em frente a uma floricultura',
        accuracyMeters: null,
        source: 'manual',
      },
    });
    const ranked = rankPossibleMatches(
      {
        species: 'cat',
        traits: traits({ colors: ['orange'], size: null, ageGroup: 'young' }),
        location: {
          coordinates: null,
          description: 'Em frente à floricultura do bairro',
          accuracyMeters: null,
          source: 'manual',
        },
      },
      [withoutCoords],
    );
    expect(ranked).toHaveLength(0);
  });
});

describe('retângulo da consulta', () => {
  it('contém um ponto a 350 m e deixa de fora um ponto a 500 m', () => {
    const origin = { latitude: -23.5717, longitude: -46.6297 };
    const box = boundingBox(origin.latitude, origin.longitude, 400);
    const near = { latitude: origin.latitude + 350 / 111_320, longitude: origin.longitude };
    const far = { latitude: origin.latitude + 500 / 111_320, longitude: origin.longitude };

    expect(near.latitude).toBeGreaterThanOrEqual(box.minLat);
    expect(near.latitude).toBeLessThanOrEqual(box.maxLat);
    expect(far.latitude).toBeGreaterThan(box.maxLat);
    expect(distanceInMeters(origin, near)).toBeLessThanOrEqual(400);
  });
});

describe('findPossibleMatches com dados de demonstração', () => {
  it('sugere o cachorro caramelo próximo e não inclui o registro encerrado nem o gato do Rio', async () => {
    const services = createTestServices();
    const result = await findPossibleMatches(services, registration());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const ids = result.value.map((match) => match.occurrence.id);
    expect(ids).toContain('AP-DEM001');
    expect(ids).not.toContain('AP-DEM005');
    expect(ids).not.toContain('AP-DEM007');
  });
});
