import { createOccurrence, findPossibleMatches, registerSighting } from '@/domain';

import { createTestServices, DEMO_ANA_ID, registration } from './helpers';

describe('fluxo de cadastro', () => {
  it('cria ocorrência com avistamento inicial e status registered', async () => {
    const services = createTestServices();
    const before = await services.occurrences.listByAuthor(DEMO_ANA_ID);
    expect(before.ok).toBe(true);
    const previousCount = before.ok ? before.value.length : 0;

    const created = await createOccurrence(
      services,
      registration({
        species: 'other',
        colors: ['gray'],
        location: {
          coordinates: null,
          description: 'Portão de uma escola (referência de teste)',
          accuracyMeters: null,
          source: 'manual',
        },
      }),
      DEMO_ANA_ID,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    expect(created.value.id).toBe('AP-TEST001');
    expect(created.value.operationalStatus).toBe('registered');
    expect(created.value.authorId).toBe(DEMO_ANA_ID);
    expect(created.value.isDemo).toBe(false);

    const sightings = await services.sightings.listByOccurrence(created.value.id);
    expect(sightings.ok).toBe(true);
    if (!sightings.ok) return;
    expect(sightings.value).toHaveLength(1);
    expect(sightings.value[0]?.type).toBe('initial_report');

    const after = await services.occurrences.listByAuthor(DEMO_ANA_ID);
    expect(after.ok && after.value.length).toBe(previousCount + 1);
  });

  it('ao escolher correspondência existente, o avistamento não cria nova ocorrência', async () => {
    const services = createTestServices();
    const listed = await services.occurrences.listByAuthor(DEMO_ANA_ID);
    expect(listed.ok).toBe(true);
    const countBefore = listed.ok ? listed.value.length : 0;

    const matches = await findPossibleMatches(services, registration());
    expect(matches.ok).toBe(true);
    if (!matches.ok) return;
    const existing = matches.value.find((match) => match.occurrence.id === 'AP-DEM001');
    expect(existing).toBeDefined();

    const sighting = await registerSighting(
      services,
      'AP-DEM001',
      {
        type: 'seen_again',
        description: 'Vi o mesmo cachorro na calçada.',
        location: {
          coordinates: { latitude: -23.5721, longitude: -46.6301 },
          description: 'Perto da praça',
          accuracyMeters: null,
          source: 'manual',
        },
        photo: null,
      },
      DEMO_ANA_ID,
    );
    expect(sighting.ok).toBe(true);

    const listedAfter = await services.occurrences.listByAuthor(DEMO_ANA_ID);
    expect(listedAfter.ok && listedAfter.value.length).toBe(countBefore);

    const history = await services.sightings.listByOccurrence('AP-DEM001');
    expect(history.ok).toBe(true);
    if (!history.ok) return;
    expect(history.value.some((item) => item.id === 'sgt_test_1')).toBe(true);
    expect(history.value.length).toBeGreaterThan(1);
  });

  it('não mostra sucesso quando a gravação falha', async () => {
    const services = createTestServices({ failWrites: true });
    const created = await createOccurrence(services, registration({ colors: ['white'] }), DEMO_ANA_ID);
    expect(created.ok).toBe(false);
    if (created.ok) return;
    expect(created.error.code).toBe('network');

    const missing = await services.occurrences.getById('AP-TEST001');
    expect(missing.ok).toBe(false);
  });
});
