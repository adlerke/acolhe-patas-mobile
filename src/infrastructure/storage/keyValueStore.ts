/** Abstração mínima de armazenamento local chave-valor (somente strings). */
export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export class MemoryKeyValueStore implements KeyValueStore {
  private readonly data = new Map<string, string>();

  async getItem(key: string): Promise<string | null> {
    return this.data.get(key) ?? null;
  }

  async setItem(key: string, value: string): Promise<void> {
    this.data.set(key, value);
  }

  async removeItem(key: string): Promise<void> {
    this.data.delete(key);
  }
}

export const STORAGE_KEYS = {
  mockDatabase: 'acolhe-patas/mock-db',
  session: 'acolhe-patas/session',
  onboarding: 'acolhe-patas/onboarding-completed',
  pendingEmail: 'acolhe-patas/auth-pending-email',
  emailAccounts: 'acolhe-patas/auth-email-accounts',
} as const;
