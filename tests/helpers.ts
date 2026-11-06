import {
  EMPTY_REGISTRATION,
  type Clock,
  type IdGenerator,
  type RegistrationFormValues,
} from '@/domain';
import { createServices, type AppServices } from '@/infrastructure/services/createServices';
import { MemoryKeyValueStore } from '@/infrastructure/storage/keyValueStore';

export const FIXED_NOW = new Date('2026-10-13T20:00:00.000Z');

export function createTestClock(now: Date = FIXED_NOW): Clock {
  return { now: () => new Date(now.getTime()) };
}

export function createTestIds(prefix = 'TEST'): IdGenerator {
  let occurrences = 0;
  let sightings = 0;
  let users = 0;
  return {
    occurrenceId: () => `AP-${prefix}${String(++occurrences).padStart(3, '0')}`,
    sightingId: () => `sgt_${prefix.toLowerCase()}_${++sightings}`,
    userId: () => `usr_${prefix.toLowerCase()}_${++users}`,
    abuseReportId: () => `ab_${prefix.toLowerCase()}_${++sightings}`,
  };
}

export function createTestServices(options?: {
  failReads?: boolean;
  failWrites?: boolean;
  emptyCampaigns?: boolean;
  now?: Date;
  prefix?: string;
  mockBehavior?: Partial<import('@/data/mock/mockRuntime').MockBehaviorSettings>;
}): AppServices {
  return createServices({
    backend: 'mock',
    store: new MemoryKeyValueStore(),
    clock: createTestClock(options?.now),
    ids: createTestIds(options?.prefix),
    mockBehavior: {
      latencyMs: 0,
      failReads: options?.failReads ?? false,
      failWrites: options?.failWrites ?? false,
      emptyCampaigns: options?.emptyCampaigns ?? false,
      ...options?.mockBehavior,
    },
  });
}

export const DEMO_ANA_ID = 'usr_demo_ana';

export function registration(overrides: Partial<RegistrationFormValues> = {}): RegistrationFormValues {
  return {
    ...EMPTY_REGISTRATION,
    species: 'dog',
    colors: ['caramel'],
    size: 'medium',
    coat: 'short',
    ageGroup: 'adult',
    hasCollar: false,
    location: {
      coordinates: { latitude: -23.5717, longitude: -46.6297 },
      description: 'Calçada próxima à praça (referência de teste)',
      accuracyMeters: null,
      source: 'manual',
    },
    condition: 'needs_help',
    ...overrides,
  };
}
