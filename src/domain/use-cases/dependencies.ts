import type {
  MediaStorage,
  OccurrenceRepository,
  OperationalUpdateRepository,
  SightingRepository,
} from '../repositories';
import type { Clock, IdGenerator } from '../shared/runtime';

export interface OccurrenceDeps {
  readonly occurrences: OccurrenceRepository;
  readonly sightings: SightingRepository;
  readonly operationalUpdates: OperationalUpdateRepository;
  readonly media: MediaStorage;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}
