import { STORAGE_KEYS } from '@/infrastructure/storage/keyValueStore';
import { MockDatabase } from '@/data/mock/mockDatabase';
import { MOCK_SCHEMA_VERSION } from '@/data/mock/seed';
import { MemoryKeyValueStore } from '@/infrastructure/storage/keyValueStore';

import { createTestClock, createTestServices, FIXED_NOW } from './helpers';

describe('repositório mockado', () => {
  it('falha leituras e gravações quando o comportamento de demo está ligado', async () => {
    const failingReads = createTestServices({ failReads: true });
    const read = await failingReads.occurrences.getById('AP-DEM001');
    expect(read.ok).toBe(false);
    if (!read.ok) expect(read.error.code).toBe('network');

    const failingWrites = createTestServices({ failWrites: true });
    const listed = await failingWrites.occurrences.listByAuthor('usr_demo_ana');
    expect(listed.ok).toBe(true);

    const write = await failingWrites.sightings.add({
      id: 'sgt_fail',
      occurrenceId: 'AP-DEM001',
      authorId: 'usr_demo_ana',
      type: 'still_present',
      observedAt: FIXED_NOW.toISOString(),
      location: null,
      description: 'não deve persistir',
      photo: null,
      createdAt: FIXED_NOW.toISOString(),
    });
    expect(write.ok).toBe(false);
  });

  it('recria a demonstração quando a versão do snapshot é incompatível', async () => {
    const store = new MemoryKeyValueStore();
    await store.setItem(STORAGE_KEYS.mockDatabase, JSON.stringify({ version: 0, occurrences: [] }));
    const db = new MockDatabase(store, createTestClock());
    const snapshot = await db.read();
    expect(snapshot.version).toBe(MOCK_SCHEMA_VERSION);
    expect(snapshot.occurrences.some((item) => item.id === 'AP-DEM001')).toBe(true);
  });

  it('recria a demonstração quando o JSON está corrompido', async () => {
    const store = new MemoryKeyValueStore();
    await store.setItem(STORAGE_KEYS.mockDatabase, '{isto não é json');
    const db = new MockDatabase(store, createTestClock());
    const snapshot = await db.read();
    expect(snapshot.occurrences.length).toBeGreaterThan(0);
  });
});
