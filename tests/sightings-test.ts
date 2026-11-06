import { getOccurrenceDetails, registerSighting } from '@/domain';

import { createTestServices, DEMO_ANA_ID, registration } from './helpers';

describe('avistamentos no repositório', () => {
  it('preserva o histórico e não altera o status operacional', async () => {
    const services = createTestServices();
    const before = await getOccurrenceDetails(services, 'AP-DEM001', DEMO_ANA_ID);
    expect(before.ok).toBe(true);
    if (!before.ok) return;
    const statusBefore = before.value.occurrence.operationalStatus;
    const eventsBefore = before.value.citizenEventCount;

    const added = await registerSighting(
      services,
      'AP-DEM001',
      {
        type: 'still_present',
        description: 'Ainda está deitado no mesmo lugar.',
        location: registration().location,
        photo: null,
      },
      DEMO_ANA_ID,
    );
    expect(added.ok).toBe(true);

    const after = await getOccurrenceDetails(services, 'AP-DEM001', DEMO_ANA_ID);
    expect(after.ok).toBe(true);
    if (!after.ok) return;
    expect(after.value.occurrence.operationalStatus).toBe(statusBefore);
    expect(after.value.citizenEventCount).toBe(eventsBefore + 1);
    expect(after.value.timeline[0]?.kind).toBe('citizen');
    if (after.value.timeline[0]?.kind === 'citizen') {
      expect(after.value.timeline[0].sighting.description).toBe('Ainda está deitado no mesmo lugar.');
    }
  });

  it('recusa avistamento em ocorrência encerrada', async () => {
    const services = createTestServices();
    const result = await registerSighting(
      services,
      'AP-DEM005',
      { type: 'still_present', description: '', location: null, photo: null },
      DEMO_ANA_ID,
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('forbidden');

    const history = await services.sightings.listByOccurrence('AP-DEM005');
    expect(history.ok).toBe(true);
    if (!history.ok) return;
    expect(history.value.every((item) => item.type === 'initial_report' || item.id.startsWith('sgt_dem'))).toBe(true);
    expect(history.value.some((item) => item.id.startsWith('sgt_test_'))).toBe(false);
  });
});
