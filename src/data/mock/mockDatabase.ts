import type { Clock } from '@/domain';
import { STORAGE_KEYS, type KeyValueStore } from '@/infrastructure/storage/keyValueStore';

import { createSeed, MOCK_SCHEMA_VERSION, type MockSnapshot } from './seed';

/**
 * Banco local que sustenta os repositórios mockados. Guarda um único snapshot
 * JSON no armazenamento do aparelho. Não é compartilhado entre aparelhos ou
 * usuários reais — serve apenas para demonstração e desenvolvimento.
 */
export class MockDatabase {
  private snapshot: MockSnapshot | null = null;
  private loading: Promise<MockSnapshot> | null = null;
  private writeQueue: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly store: KeyValueStore,
    private readonly clock: Clock,
    private readonly seedFactory: (now: Date) => MockSnapshot = createSeed,
  ) {}

  async read(): Promise<MockSnapshot> {
    if (this.snapshot) return this.snapshot;
    this.loading ??= this.load().catch((error: unknown) => {
      this.loading = null;
      throw error;
    });
    return this.loading;
  }

  /** Aplica uma alteração e persiste. Gravações são serializadas para evitar perdas. */
  async write<T>(mutate: (current: MockSnapshot) => { next: MockSnapshot; result: T }): Promise<T> {
    const run = this.writeQueue.then(async () => {
      const current = await this.read();
      const { next, result } = mutate(current);
      await this.store.setItem(STORAGE_KEYS.mockDatabase, JSON.stringify(next));
      this.snapshot = next;
      return result;
    });
    this.writeQueue = run.catch(() => undefined);
    return run;
  }

  /** Descarta as alterações locais e recria os dados de demonstração. */
  async reset(): Promise<void> {
    const fresh = this.seedFactory(this.clock.now());
    await this.store.setItem(STORAGE_KEYS.mockDatabase, JSON.stringify(fresh));
    this.snapshot = fresh;
  }

  private async load(): Promise<MockSnapshot> {
    try {
      const raw = await this.store.getItem(STORAGE_KEYS.mockDatabase);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<MockSnapshot>;
        if (parsed.version === MOCK_SCHEMA_VERSION) {
          this.snapshot = parsed as MockSnapshot;
          return this.snapshot;
        }
      }
    } catch {
      // Snapshot ilegível: recria a demonstração em vez de travar o app.
    }
    await this.reset();
    if (!this.snapshot) throw new Error('Falha ao inicializar os dados de demonstração.');
    return this.snapshot;
  }
}
