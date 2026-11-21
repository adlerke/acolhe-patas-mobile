import type { Clock, IdGenerator } from '@/domain';

import type { AppServices } from '@/infrastructure/services/createServices';

import { FirebaseAuthRepository, FirebaseProfileRepository } from './authRepositories';
import {
  FirebaseAbuseReportRepository,
  FirebaseAdoptionRepository,
  FirebaseCampaignRepository,
  FirebaseMediaStorage,
  FirebaseOccurrenceRepository,
  FirebaseOperationalUpdateRepository,
  FirebaseSightingRepository,
} from './dataRepositories';
import { FirebaseOrganizationDirectory } from './organizationRepository';
import { FirebaseRecognitionRepository } from './recognitionRepository';

export function createFirebaseAppServices(deps: { clock: Clock; ids: IdGenerator; onboarding: AppServices['onboarding'] }): AppServices {
  return {
    backend: 'firebase',
    clock: deps.clock,
    ids: deps.ids,
    auth: new FirebaseAuthRepository(),
    profiles: new FirebaseProfileRepository(),
    occurrences: new FirebaseOccurrenceRepository(),
    sightings: new FirebaseSightingRepository(),
    operationalUpdates: new FirebaseOperationalUpdateRepository(),
    media: new FirebaseMediaStorage(),
    campaigns: new FirebaseCampaignRepository(),
    adoptions: new FirebaseAdoptionRepository(),
    organizations: new FirebaseOrganizationDirectory(),
    abuseReports: new FirebaseAbuseReportRepository(),
    recognitions: new FirebaseRecognitionRepository(),
    onboarding: deps.onboarding,
    demo: null,
  };
}
