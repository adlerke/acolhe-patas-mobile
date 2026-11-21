import { MockDatabase } from '@/data/mock/mockDatabase';
import { MockAbuseReportRepository } from '@/data/mock/mockAbuseReportRepository';
import { MockAdoptionRepository } from '@/data/mock/mockAdoptionRepository';
import { MockCampaignRepository } from '@/data/mock/mockCampaignRepository';
import { MockOrganizationDirectory } from '@/data/mock/mockOrganizationRepository';
import {
  MockAuthRepository,
  MockMediaStorage,
  MockOccurrenceRepository,
  MockOperationalUpdateRepository,
  MockProfileRepository,
  MockSightingRepository,
} from '@/data/mock/mockRepositories';
import { MockRuntime, type MockBehaviorSettings } from '@/data/mock/mockRuntime';
import { DEMO_REFERENCE_POINT, DEMO_USER_EMAIL, DEMO_USER_NAME } from '@/data/mock/seed';
import {
  ok,
  systemClock,
  type AbuseReportRepository,
  type AdoptionRepository,
  type AuthRepository,
  type CampaignRepository,
  type Clock,
  type Coordinates,
  type IdGenerator,
  type OccurrenceDeps,
  type OrganizationDirectory,
  type ProfileRepository,
} from '@/domain';

import { randomIdGenerator } from '../ids';
import { STORAGE_KEYS, type KeyValueStore } from '../storage/keyValueStore';

export type DataBackend = 'mock' | 'firebase';
export type DemoBehaviorSettings = MockBehaviorSettings;

export interface OnboardingStore {
  isCompleted(): Promise<boolean>;
  markCompleted(): Promise<void>;
}

/** Recursos exclusivos do modo demonstração (ausentes com backend real). */
export interface DemoControls {
  readonly referencePoint: Coordinates;
  /** Perfil que já possui ocorrências e avistamentos nos dados de demonstração. */
  readonly demoAccount: { readonly displayName: string; readonly email: string };
  getBehavior(): MockBehaviorSettings;
  updateBehavior(patch: Partial<MockBehaviorSettings>): void;
  subscribe(listener: (settings: MockBehaviorSettings) => void): () => void;
  resetData(): Promise<void>;
}

export interface AppServices extends OccurrenceDeps {
  readonly backend: DataBackend;
  readonly auth: AuthRepository;
  readonly profiles: ProfileRepository;
  readonly campaigns: CampaignRepository;
  readonly adoptions: AdoptionRepository;
  readonly organizations: OrganizationDirectory;
  readonly abuseReports: AbuseReportRepository;
  readonly recognitions: { listMine(userId: string): Promise<import('@/domain').Result<import('@/domain').Recognition[]>> };
  readonly onboarding: OnboardingStore;
  readonly demo: DemoControls | null;
}

export interface ServicesConfig {
  readonly backend: DataBackend;
  readonly store: KeyValueStore;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
  readonly mockBehavior?: Partial<MockBehaviorSettings>;
}

function createOnboardingStore(store: KeyValueStore): OnboardingStore {
  return {
    isCompleted: async () => (await store.getItem(STORAGE_KEYS.onboarding)) === 'true',
    markCompleted: () => store.setItem(STORAGE_KEYS.onboarding, 'true'),
  };
}

/**
 * Único ponto da aplicação que decide de onde vêm os dados. Para integrar o
 * Firebase, implemente os contratos de `src/domain/repositories` em
 * `src/data/firebase/` e retorne-os no ramo `firebase` abaixo.
 */
export function createServices(config: ServicesConfig): AppServices {
  const clock = config.clock ?? systemClock;
  const ids = config.ids ?? randomIdGenerator;

  if (config.backend === 'firebase') {
    // Carrega o SDK nativo só neste modo, para os testes Jest continuarem no mock.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createFirebaseAppServices } = require('@/data/firebase/createFirebaseAppServices') as typeof import('@/data/firebase/createFirebaseAppServices');
    return createFirebaseAppServices({
      clock,
      ids,
      onboarding: createOnboardingStore(config.store),
    });
  }

  const runtime = new MockRuntime(config.mockBehavior);
  const db = new MockDatabase(config.store, clock);

  return {
    backend: 'mock',
    clock,
    ids,
    auth: new MockAuthRepository(db, config.store, clock, ids),
    profiles: new MockProfileRepository(db),
    occurrences: new MockOccurrenceRepository(db, runtime),
    sightings: new MockSightingRepository(db, runtime),
    operationalUpdates: new MockOperationalUpdateRepository(db, runtime),
    media: new MockMediaStorage(),
    campaigns: new MockCampaignRepository(runtime),
    adoptions: new MockAdoptionRepository(runtime),
    organizations: new MockOrganizationDirectory(),
    abuseReports: new MockAbuseReportRepository(db, runtime),
    recognitions: { listMine: async () => ok([]) },
    onboarding: createOnboardingStore(config.store),
    demo: {
      referencePoint: DEMO_REFERENCE_POINT,
      demoAccount: { displayName: DEMO_USER_NAME, email: DEMO_USER_EMAIL },
      getBehavior: () => runtime.getSettings(),
      updateBehavior: (patch) => runtime.update(patch),
      subscribe: (listener) => runtime.subscribe(listener),
      resetData: () => db.reset(),
    },
  };
}

export function resolveBackend(value: string | undefined): DataBackend {
  return value === 'firebase' ? 'firebase' : 'mock';
}
