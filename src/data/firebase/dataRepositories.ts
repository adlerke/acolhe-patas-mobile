import {
  applySightingToOccurrence,
  boundingBox,
  ADOPTION_UNAVAILABLE_MESSAGE,
  DEFAULT_MATCH_OPTIONS,
  fail,
  ok,
  type AbuseReport,
  type AbuseReportRepository,
  type AdoptionProfile,
  type AdoptionRepository,
  type CampaignRepository,
  type MatchCandidateQuery,
  type MediaOwner,
  type MediaStorage,
  type NewAbuseReportInput,
  type Occurrence,
  type OccurrenceId,
  type OccurrenceRepository,
  type OperationalUpdate,
  type OperationalUpdateRepository,
  type PhotoRef,
  type Result,
  type Sighting,
  type SightingRepository,
  type UserId,
} from '@/domain';

import {
  adoptionFrom,
  campaignFrom,
  occurrenceFrom,
  occurrenceToWrite,
  sightingFrom,
  sightingToWrite,
  toStoredLocation,
  updateFrom,
} from './documents';
import {
  commitWrites,
  fromFirebaseError,
  queryEquals,
  queryEqualsInBox,
  queryIncludes,
  queryWhereAll,
  readDocument,
  uploadImage,
} from './native';
import { resolveRegistrationCity } from '@/infrastructure/device/location';

function byCreatedDesc<T extends { createdAt: string }>(items: T[]): T[] {
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export class FirebaseOccurrenceRepository implements OccurrenceRepository {
  async getById(id: OccurrenceId): Promise<Result<Occurrence>> {
    try {
      const row = await readDocument('occurrences', id);
      if (!row) return fail('not_found', 'Não encontramos esta ocorrência. Ela pode ter sido removida.');
      return ok(occurrenceFrom(row.id, row.data));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível abrir esta ocorrência.');
    }
  }

  async listByIds(ids: readonly OccurrenceId[]): Promise<Result<Occurrence[]>> {
    try {
      const rows = await Promise.all(ids.map((id) => readDocument('occurrences', id)));
      return ok(rows.filter((row) => row !== null).map((row) => occurrenceFrom(row.id, row.data)));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar as ocorrências.');
    }
  }

  async listByAuthor(userId: UserId): Promise<Result<Occurrence[]>> {
    try {
      const rows = await queryEquals('occurrences', 'authorId', userId);
      return ok(byCreatedDesc(rows.map((row) => occurrenceFrom(row.id, row.data))));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar seus registros.');
    }
  }

  async listMatchCandidates(query: MatchCandidateQuery): Promise<Result<Occurrence[]>> {
    if (!query.coordinates) {
      return fail('validation', 'Marque o local no mapa ou use sua localização para procurar registros parecidos.');
    }
    const city = await resolveRegistrationCity(query.coordinates);
    if (!city.ok) return city;
    try {
      const excluded = new Set(query.excludeStatuses);
      const box = boundingBox(
        query.coordinates.latitude,
        query.coordinates.longitude,
        DEFAULT_MATCH_OPTIONS.maxDistanceMeters,
      );
      const equals = [
        { field: 'cityId', value: city.value.id },
        { field: 'species', value: query.species },
      ];
      const [registered, lastKnown] = await Promise.all([
        queryEqualsInBox(
          'occurrences',
          equals,
          'location.coordinates.latitude',
          'location.coordinates.longitude',
          box,
        ),
        queryEqualsInBox(
          'occurrences',
          equals,
          'lastKnownLocation.coordinates.latitude',
          'lastKnownLocation.coordinates.longitude',
          box,
        ),
      ]);
      const rows = [...new Map([...registered, ...lastKnown].map((row) => [row.id, row])).values()];
      return ok(
        rows
          .map((row) => occurrenceFrom(row.id, row.data))
          .filter((item) => !excluded.has(item.operationalStatus)),
      );
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível procurar registros parecidos.');
    }
  }

  async createWithInitialSighting(occurrence: Occurrence, initialSighting: Sighting): Promise<Result<Occurrence>> {
    if (initialSighting.occurrenceId !== occurrence.id || initialSighting.type !== 'initial_report') {
      return fail('validation', 'O evento inicial não corresponde à ocorrência.');
    }
    if (!occurrence.location.coordinates) {
      return fail('validation', 'Marque o local no mapa ou use sua localização.');
    }
    const city = await resolveRegistrationCity(occurrence.location.coordinates);
    if (!city.ok) return city;
    try {
      await commitWrites([
        {
          kind: 'set',
          collectionName: 'occurrences',
          id: occurrence.id,
          data: occurrenceToWrite(occurrence, city.value.id),
        },
        {
          kind: 'set',
          collectionName: 'sightings',
          id: initialSighting.id,
          data: sightingToWrite(initialSighting, city.value.id),
        },
      ]);
      return ok(occurrence);
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível salvar o registro.');
    }
  }
}

function cityScope(cityId: string | null | undefined): { field: string; value: string } | null {
  const value = cityId?.trim();
  return value ? { field: 'cityId', value } : null;
}

function isMissingIndex(error: unknown): boolean {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : '';
  return code.includes('failed-precondition');
}

export class FirebaseSightingRepository implements SightingRepository {
  async listByOccurrence(occurrenceId: OccurrenceId, cityId?: string | null): Promise<Result<Sighting[]>> {
    const scope = cityScope(cityId);
    if (!scope) return ok([]);
    try {
      const rows = await sightingsForCity(scope.value, [occurrenceId]);
      return ok(rows.map((row) => sightingFrom(row.id, row.data)).sort((a, b) => b.observedAt.localeCompare(a.observedAt)));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar o histórico.');
    }
  }

  async listByAuthor(userId: UserId): Promise<Result<Sighting[]>> {
    try {
      const rows = await queryEquals('sightings', 'authorId', userId);
      return ok(rows.map((row) => sightingFrom(row.id, row.data)).sort((a, b) => b.observedAt.localeCompare(a.observedAt)));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar seus avistamentos.');
    }
  }

  async listByOccurrences(occurrenceIds: readonly OccurrenceId[], cityId?: string | null): Promise<Result<Sighting[]>> {
    const scope = cityScope(cityId);
    if (!scope || occurrenceIds.length === 0) return ok([]);
    try {
      const rows = await sightingsForCity(scope.value, occurrenceIds);
      return ok(rows.map((row) => sightingFrom(row.id, row.data)).sort((a, b) => b.observedAt.localeCompare(a.observedAt)));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar os avistamentos.');
    }
  }

  async add(sighting: Sighting): Promise<Result<Sighting>> {
    try {
      const current = await readDocument('occurrences', sighting.occurrenceId);
      if (!current) return fail('not_found', 'A ocorrência deste avistamento não foi encontrada.');
      const occurrence = occurrenceFrom(current.id, current.data);
      const updated = applySightingToOccurrence(occurrence, sighting);
      const cityId = String(current.data.cityId ?? '');
      if (!cityId) return fail('validation', 'Este registro não tem cidade definida.');
      await commitWrites([
        { kind: 'set', collectionName: 'sightings', id: sighting.id, data: sightingToWrite(sighting, cityId) },
        {
          kind: 'update',
          collectionName: 'occurrences',
          id: sighting.occurrenceId,
          data: {
            lastSightedAt: updated.lastSightedAt,
            lastSightingAt: updated.lastSightedAt,
            lastKnownLocation: toStoredLocation(updated.lastKnownLocation, cityId),
            updatedAt: updated.updatedAt,
          },
        },
      ]);
      return ok(sighting);
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível registrar o avistamento.');
    }
  }
}

export class FirebaseOperationalUpdateRepository implements OperationalUpdateRepository {
  async listByOccurrence(occurrenceId: OccurrenceId, cityId?: string | null): Promise<Result<OperationalUpdate[]>> {
    const scope = cityScope(cityId);
    if (!scope) return ok([]);
    try {
      const rows = await updatesForCity(scope.value, [occurrenceId]);
      return ok(byCreatedDesc(rows.map((row) => updateFrom(row.id, row.data))));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar as atualizações da equipe.');
    }
  }

  async listByOccurrences(occurrenceIds: readonly OccurrenceId[], cityId?: string | null): Promise<Result<OperationalUpdate[]>> {
    const scope = cityScope(cityId);
    if (!scope || occurrenceIds.length === 0) return ok([]);
    try {
      const rows = await updatesForCity(scope.value, occurrenceIds);
      return ok(byCreatedDesc(rows.map((row) => updateFrom(row.id, row.data))));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar as atualizações da equipe.');
    }
  }
}

/** A regra só libera a leitura quando a consulta inclui a cidade da conta. */
async function rowsInCity(
  collectionName: string,
  cityId: string,
  occurrenceIds: readonly string[],
): Promise<{ id: string; data: Record<string, unknown> }[]> {
  const scope = { field: 'cityId', value: cityId };
  try {
    const only = occurrenceIds[0];
    if (occurrenceIds.length === 1 && only) {
      return await queryEquals(collectionName, 'occurrenceId', only, scope);
    }
    return await queryIncludes(collectionName, 'occurrenceId', occurrenceIds, scope);
  } catch (cause) {
    if (!isMissingIndex(cause)) throw cause;
    const wanted = new Set(occurrenceIds);
    const rows = await queryEquals(collectionName, 'cityId', cityId);
    return rows.filter((row) => wanted.has(String(row.data.occurrenceId ?? '')));
  }
}

function sightingsForCity(cityId: string, occurrenceIds: readonly string[]) {
  return rowsInCity('sightings', cityId, occurrenceIds);
}

function updatesForCity(cityId: string, occurrenceIds: readonly string[]) {
  return rowsInCity('operationalUpdates', cityId, occurrenceIds);
}

export class FirebaseCampaignRepository implements CampaignRepository {
  async listActive(now: Date, cityId: string | null) {
    try {
      if (!cityId) return ok([]);
      const rows = await queryWhereAll('campaigns', [
        { field: 'cityId', value: cityId },
        { field: 'status', value: 'published' },
      ]);
      const items = rows
        .map((row) => campaignFrom(row.id, row.data, now))
        .filter((item): item is NonNullable<typeof item> => item !== null)
        .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
      return ok(items);
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar as campanhas.');
    }
  }

  async getById(id: string, now: Date) {
    try {
      const row = await readDocument('campaigns', id);
      if (!row) return fail('not_found', 'Campanha não encontrada.');
      const campaign = campaignFrom(row.id, row.data, now);
      if (!campaign) return fail('not_found', 'Esta campanha não está disponível.');
      return ok(campaign);
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível abrir esta campanha.');
    }
  }
}

export class FirebaseAdoptionRepository implements AdoptionRepository {
  async listAvailable(cityId: string): Promise<Result<AdoptionProfile[]>> {
    try {
      const rows = await queryWhereAll('adoptions', [
        { field: 'cityId', value: cityId },
        { field: 'status', value: 'available' },
      ]);
      const items = rows
        .map((row) => adoptionFrom(row.id, row.data))
        .filter((item): item is AdoptionProfile => item !== null)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
      return ok(items);
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar os animais para adoção.');
    }
  }

  async getById(id: string): Promise<Result<AdoptionProfile>> {
    try {
      const row = await readDocument('adoptions', id);
      const profile = row ? adoptionFrom(row.id, row.data) : null;
      return profile ? ok(profile) : fail('not_found', ADOPTION_UNAVAILABLE_MESSAGE);
    } catch (cause) {
      if (isPermissionDenied(cause)) return fail('not_found', ADOPTION_UNAVAILABLE_MESSAGE);
      return fromFirebaseError(cause, 'Não foi possível abrir este perfil.');
    }
  }
}

function isPermissionDenied(error: unknown): boolean {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : '';
  return code.includes('permission-denied');
}

export class FirebaseAbuseReportRepository implements AbuseReportRepository {
  async submit(
    authorId: UserId,
    input: NewAbuseReportInput,
    id: string,
    createdAt: string,
  ): Promise<Result<AbuseReport>> {
    if (!input.location.coordinates) {
      return fail('validation', 'Marque o local no mapa ou use sua localização.');
    }
    const city = await resolveRegistrationCity(input.location.coordinates);
    if (!city.ok) return city;
    const report: AbuseReport = {
      id,
      authorId,
      location: input.location,
      description: input.description,
      photo: input.photo,
      createdAt,
    };
    try {
      await commitWrites([
        {
          kind: 'set',
          collectionName: 'abuseReports',
          id,
          data: {
            ...report,
            location: toStoredLocation(input.location, city.value.id),
            reporterCitizenId: authorId,
            organizationId: '',
            cityId: city.value.id,
            evidenceUris: input.photo ? [input.photo.uri] : [],
            triageStatus: 'received',
            urgency: 'medium',
            assignedToUserId: null,
            linkedOccurrenceId: null,
            reportedAt: createdAt,
            updatedAt: createdAt,
          },
        },
      ]);
      return ok(report);
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível enviar a denúncia.');
    }
  }
}

export class FirebaseMediaStorage implements MediaStorage {
  async persistPhoto(photo: PhotoRef, owner: MediaOwner): Promise<Result<PhotoRef>> {
    if (photo.uri.startsWith('https://') || photo.uri.startsWith('http://')) return ok(photo);
    const folder = owner.kind === 'abuse_report' ? 'abuseReports' : owner.kind === 'sighting' ? 'sightings' : 'occurrences';
    try {
      const uri = await uploadImage(`${folder}/${owner.id}/photo.jpg`, photo.uri);
      return ok({ ...photo, uri });
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível enviar a foto.');
    }
  }
}
