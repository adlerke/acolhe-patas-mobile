import {
  applySightingToOccurrence,
  DEFAULT_USER_PREFERENCES,
  fail,
  ok,
  type AuthRepository,
  type Clock,
  type DemoSignInInput,
  type EmailAuthState,
  type IdGenerator,
  type MatchCandidateQuery,
  type MediaOwner,
  type MediaStorage,
  type Occurrence,
  type OccurrenceId,
  type OccurrenceRepository,
  type OperationalUpdate,
  type OperationalUpdateRepository,
  type PhotoRef,
  type ProfileRepository,
  type ProfileUpdate,
  type HomeCity,
  type RegistrationInput,
  type Result,
  type Session,
  type Sighting,
  type SightingRepository,
  type User,
  type UserId,
  type UserPreferences,
} from '@/domain';
import { STORAGE_KEYS, type KeyValueStore } from '@/infrastructure/storage/keyValueStore';

import type { MockDatabase } from './mockDatabase';
import type { MockRuntime } from './mockRuntime';

const byNewest = <T extends { createdAt: string }>(a: T, b: T) => b.createdAt.localeCompare(a.createdAt);
const byObservedNewest = (a: Sighting, b: Sighting) => b.observedAt.localeCompare(a.observedAt);

export class MockOccurrenceRepository implements OccurrenceRepository {
  constructor(
    private readonly db: MockDatabase,
    private readonly runtime: MockRuntime,
  ) {}

  getById(id: OccurrenceId): Promise<Result<Occurrence>> {
    return this.runtime.read(async () => {
      const { occurrences } = await this.db.read();
      const found = occurrences.find((o) => o.id === id);
      return found ? ok(found) : fail('not_found', 'Não encontramos esta ocorrência. Ela pode ter sido removida.');
    });
  }

  listByIds(ids: readonly OccurrenceId[]): Promise<Result<Occurrence[]>> {
    return this.runtime.read(async () => {
      const wanted = new Set(ids);
      const { occurrences } = await this.db.read();
      return ok(occurrences.filter((o) => wanted.has(o.id)));
    });
  }

  listByAuthor(userId: UserId): Promise<Result<Occurrence[]>> {
    return this.runtime.read(async () => {
      const { occurrences } = await this.db.read();
      return ok(occurrences.filter((o) => o.authorId === userId).sort(byNewest));
    });
  }

  listMatchCandidates(query: MatchCandidateQuery): Promise<Result<Occurrence[]>> {
    return this.runtime.read(async () => {
      const { occurrences } = await this.db.read();
      return ok(
        occurrences.filter(
          (o) => o.species === query.species && !query.excludeStatuses.includes(o.operationalStatus),
        ),
      );
    });
  }

  createWithInitialSighting(occurrence: Occurrence, initialSighting: Sighting): Promise<Result<Occurrence>> {
    return this.runtime.write(async () => {
      if (initialSighting.occurrenceId !== occurrence.id || initialSighting.type !== 'initial_report') {
        return fail('validation', 'O evento inicial não corresponde à ocorrência.');
      }
      return this.db.write<Result<Occurrence>>((current) => {
        if (current.occurrences.some((o) => o.id === occurrence.id)) {
          return { next: current, result: fail('conflict', 'Já existe uma ocorrência com este identificador.') };
        }
        return {
          next: {
            ...current,
            occurrences: [occurrence, ...current.occurrences],
            sightings: [initialSighting, ...current.sightings],
          },
          result: ok(occurrence),
        };
      });
    });
  }
}

export class MockSightingRepository implements SightingRepository {
  constructor(
    private readonly db: MockDatabase,
    private readonly runtime: MockRuntime,
  ) {}

  listByOccurrence(occurrenceId: OccurrenceId): Promise<Result<Sighting[]>> {
    return this.runtime.read(async () => {
      const { sightings } = await this.db.read();
      return ok(sightings.filter((s) => s.occurrenceId === occurrenceId).sort(byObservedNewest));
    });
  }

  listByAuthor(userId: UserId): Promise<Result<Sighting[]>> {
    return this.runtime.read(async () => {
      const { sightings } = await this.db.read();
      return ok(sightings.filter((s) => s.authorId === userId).sort(byObservedNewest));
    });
  }

  listByOccurrences(occurrenceIds: readonly OccurrenceId[]): Promise<Result<Sighting[]>> {
    return this.runtime.read(async () => {
      const wanted = new Set(occurrenceIds);
      const { sightings } = await this.db.read();
      return ok(sightings.filter((s) => wanted.has(s.occurrenceId)).sort(byObservedNewest));
    });
  }

  add(sighting: Sighting): Promise<Result<Sighting>> {
    return this.runtime.write(() =>
      this.db.write<Result<Sighting>>((current) => {
        const occurrence = current.occurrences.find((o) => o.id === sighting.occurrenceId);
        if (!occurrence) {
          return { next: current, result: fail('not_found', 'A ocorrência deste avistamento não foi encontrada.') };
        }
        if (current.sightings.some((s) => s.id === sighting.id)) {
          return { next: current, result: fail('conflict', 'Este avistamento já foi registrado.') };
        }
        const updated = applySightingToOccurrence(occurrence, sighting);
        return {
          next: {
            ...current,
            // Apenas acrescenta: eventos anteriores permanecem intactos.
            sightings: [sighting, ...current.sightings],
            occurrences: current.occurrences.map((o) => (o.id === updated.id ? updated : o)),
          },
          result: ok(sighting),
        };
      }),
    );
  }
}

export class MockOperationalUpdateRepository implements OperationalUpdateRepository {
  constructor(
    private readonly db: MockDatabase,
    private readonly runtime: MockRuntime,
  ) {}

  listByOccurrence(occurrenceId: OccurrenceId): Promise<Result<OperationalUpdate[]>> {
    return this.runtime.read(async () => {
      const { operationalUpdates } = await this.db.read();
      return ok(operationalUpdates.filter((u) => u.occurrenceId === occurrenceId).sort(byNewest));
    });
  }

  listByOccurrences(occurrenceIds: readonly OccurrenceId[]): Promise<Result<OperationalUpdate[]>> {
    return this.runtime.read(async () => {
      const wanted = new Set(occurrenceIds);
      const { operationalUpdates } = await this.db.read();
      return ok(operationalUpdates.filter((u) => wanted.has(u.occurrenceId)).sort(byNewest));
    });
  }
}

/**
 * Autenticação mock: e-mail e senha locais, com o atalho do perfil de demonstração.
 */
export class MockAuthRepository implements AuthRepository {
  constructor(
    private readonly db: MockDatabase,
    private readonly store: KeyValueStore,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  private async readAccounts(): Promise<Record<string, { password: string; userId: string }>> {
    const raw = await this.store.getItem(STORAGE_KEYS.emailAccounts);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, { password: string; userId: string }>;
  }

  private async writeAccounts(accounts: Record<string, { password: string; userId: string }>): Promise<void> {
    await this.store.setItem(STORAGE_KEYS.emailAccounts, JSON.stringify(accounts));
  }

  async getPendingEmail(): Promise<Result<string | null>> {
    try {
      const email = await this.store.getItem(STORAGE_KEYS.pendingEmail);
      return ok(email);
    } catch (cause) {
      return fail('storage', 'Não foi possível recuperar o cadastro em andamento.', cause);
    }
  }

  async signInWithEmail(email: string, password: string): Promise<Result<EmailAuthState>> {
    try {
      const normalized = email.trim().toLowerCase();
      const accounts = await this.readAccounts();
      const account = accounts[normalized];
      if (!account || account.password !== password) {
        return fail('validation', 'E-mail ou senha inválidos.');
      }
      const { users } = await this.db.read();
      const user = users.find((item) => item.id === account.userId);
      if (!user || user.displayName.trim().length === 0) {
        await this.store.setItem(STORAGE_KEYS.pendingEmail, normalized);
        return ok({ status: 'needs_profile', email: normalized });
      }
      const now = this.clock.now().toISOString();
      const session: Session = { user, kind: 'email', startedAt: now };
      await this.store.setItem(STORAGE_KEYS.session, JSON.stringify(session));
      await this.store.removeItem(STORAGE_KEYS.pendingEmail);
      return ok({ status: 'ready', session });
    } catch (cause) {
      return fail('storage', 'Não foi possível entrar.', cause);
    }
  }

  async signUpWithEmail(email: string, password: string): Promise<Result<EmailAuthState>> {
    try {
      const normalized = email.trim().toLowerCase();
      const accounts = await this.readAccounts();
      if (accounts[normalized] || (await this.db.read()).users.some((user) => user.email?.toLowerCase() === normalized)) {
        return fail('validation', 'Este e-mail já está em uso. Entre ou redefina a senha.');
      }
      accounts[normalized] = { password, userId: this.ids.userId() };
      await this.writeAccounts(accounts);
      await this.store.setItem(STORAGE_KEYS.pendingEmail, normalized);
      return ok({ status: 'needs_profile', email: normalized });
    } catch (cause) {
      return fail('storage', 'Não foi possível criar a conta.', cause);
    }
  }

  async completeRegistration(input: RegistrationInput): Promise<Result<Session>> {
    try {
      const email = await this.store.getItem(STORAGE_KEYS.pendingEmail);
      if (!email) return fail('validation', 'Crie sua conta antes de concluir o cadastro.');
      const accounts = await this.readAccounts();
      const account = accounts[email];
      if (!account) return fail('validation', 'Crie sua conta antes de concluir o cadastro.');

      const displayName = input.displayName.trim();
      const photoUri = input.photo?.uri ?? null;
      const now = this.clock.now().toISOString();

      const user = await this.db.write<User>((current) => {
        const existing = current.users.find((item) => item.id === account.userId);
        if (existing) {
          const updated: User = {
            ...existing,
            displayName,
            email,
            photoUri: photoUri ?? existing.photoUri,
            city: existing.city ?? null,
          };
          return {
            next: { ...current, users: current.users.map((item) => (item.id === existing.id ? updated : item)) },
            result: updated,
          };
        }
        const created: User = {
          id: account.userId,
          displayName,
          email,
          phone: null,
          photoUri,
          city: null,
          createdAt: now,
        };
        return {
          next: {
            ...current,
            users: [...current.users, created],
            preferences: { ...current.preferences, [created.id]: DEFAULT_USER_PREFERENCES },
          },
          result: created,
        };
      });

      const session: Session = { user, kind: 'email', startedAt: now };
      await this.store.setItem(STORAGE_KEYS.session, JSON.stringify(session));
      await this.store.removeItem(STORAGE_KEYS.pendingEmail);
      return ok(session);
    } catch (cause) {
      return fail('storage', 'Não foi possível concluir seu cadastro.', cause);
    }
  }

  async sendPasswordReset(): Promise<Result<void>> {
    return ok(undefined);
  }

  async getCurrentSession(): Promise<Result<Session | null>> {
    try {
      const raw = await this.store.getItem(STORAGE_KEYS.session);
      if (!raw) return ok(null);
      const session = JSON.parse(raw) as Session;
      const { users } = await this.db.read();
      const user = users.find((u) => u.id === session.user.id);
      if (!user) return ok(null);
      const merged: User = {
        ...user,
        phone: user.phone ?? null,
        photoUri: user.photoUri ?? null,
        email: user.email ?? null,
        city: user.city ?? null,
      };
      return ok({ ...session, user: merged });
    } catch (cause) {
      return fail('storage', 'Não foi possível recuperar sua sessão de demonstração.', cause);
    }
  }

  async signInDemo(input: DemoSignInInput): Promise<Result<Session>> {
    try {
      const email = input.email?.trim().toLowerCase() || null;
      const displayName = input.displayName.trim();
      const now = this.clock.now().toISOString();

      const user = await this.db.write<User>((current) => {
        const existing = email ? current.users.find((u) => u.email?.toLowerCase() === email) : undefined;
        if (existing) return { next: current, result: existing };
        const created: User = {
          id: this.ids.userId(),
          displayName,
          email,
          phone: null,
          photoUri: null,
          city: null,
          createdAt: now,
        };
        return {
          next: {
            ...current,
            users: [...current.users, created],
            preferences: { ...current.preferences, [created.id]: DEFAULT_USER_PREFERENCES },
          },
          result: created,
        };
      });

      const session: Session = { user, kind: 'demo', startedAt: now };
      await this.store.setItem(STORAGE_KEYS.session, JSON.stringify(session));
      await this.store.removeItem(STORAGE_KEYS.pendingEmail);
      return ok(session);
    } catch (cause) {
      return fail('storage', 'Não foi possível iniciar a sessão de demonstração.', cause);
    }
  }

  async deleteAccount(): Promise<Result<void>> {
    return this.signOut();
  }

  async signOut(): Promise<Result<void>> {
    try {
      await Promise.all([
        this.store.removeItem(STORAGE_KEYS.session),
        this.store.removeItem(STORAGE_KEYS.pendingEmail),
      ]);
      return ok(undefined);
    } catch (cause) {
      return fail('storage', 'Não foi possível encerrar a sessão.', cause);
    }
  }
}

export class MockProfileRepository implements ProfileRepository {
  constructor(private readonly db: MockDatabase) {}

  async getProfile(userId: UserId): Promise<Result<User>> {
    const { users } = await this.db.read();
    const user = users.find((u) => u.id === userId);
    return user ? ok(user) : fail('not_found', 'Perfil não encontrado.');
  }

  async updateProfile(userId: UserId, update: ProfileUpdate): Promise<Result<User>> {
    try {
      return await this.db.write<Result<User>>((current) => {
        const user = current.users.find((u) => u.id === userId);
        if (!user) return { next: current, result: fail('not_found', 'Perfil não encontrado.') };
        const updated: User = { ...user, displayName: update.displayName.trim(), city: user.city ?? null };
        return {
          next: { ...current, users: current.users.map((u) => (u.id === userId ? updated : u)) },
          result: ok(updated),
        };
      });
    } catch (cause) {
      return fail('storage', 'Não foi possível salvar o perfil.', cause);
    }
  }

  async updateCity(userId: UserId, city: HomeCity): Promise<Result<User>> {
    try {
      return await this.db.write<Result<User>>((current) => {
        const user = current.users.find((u) => u.id === userId);
        if (!user) return { next: current, result: fail('not_found', 'Perfil não encontrado.') };
        const updated: User = { ...user, city };
        return {
          next: { ...current, users: current.users.map((u) => (u.id === userId ? updated : u)) },
          result: ok(updated),
        };
      });
    } catch (cause) {
      return fail('storage', 'Não foi possível salvar sua cidade.', cause);
    }
  }

  async getPreferences(userId: UserId): Promise<Result<UserPreferences>> {
    const { preferences } = await this.db.read();
    return ok({ ...DEFAULT_USER_PREFERENCES, ...preferences[userId] });
  }

  async updatePreferences(userId: UserId, update: Partial<UserPreferences>): Promise<Result<UserPreferences>> {
    try {
      return await this.db.write((current) => {
        const next: UserPreferences = { ...DEFAULT_USER_PREFERENCES, ...current.preferences[userId], ...update };
        return {
          next: { ...current, preferences: { ...current.preferences, [userId]: next } },
          result: ok(next),
        };
      });
    } catch (cause) {
      return fail('storage', 'Não foi possível salvar as preferências.', cause);
    }
  }

  async recordLegalAcceptance(): Promise<Result<void>> {
    return ok(undefined);
  }
}

/**
 * Mantém a URI local escolhida pelo cidadão. Com Firebase, esta etapa fará o
 * upload para o Storage e devolverá a URL definitiva.
 */
export class MockMediaStorage implements MediaStorage {
  async persistPhoto(photo: PhotoRef, _owner: MediaOwner): Promise<Result<PhotoRef>> {
    return ok(photo);
  }
}
