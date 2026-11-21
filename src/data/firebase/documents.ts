import {
  ANIMAL_COLORS,
  ANIMAL_SIZES,
  AGE_GROUPS,
  COAT_LENGTHS,
  type AdoptionAgeGroup,
  type AdoptionProfile,
  type AdoptionSex,
  type AdoptionSize,
  type AgeGroup,
  type AnimalColor,
  type AnimalSize,
  type Campaign,
  type CampaignKind,
  type CoatLength,
  type GeoLocation,
  type LocationSource,
  type Occurrence,
  type OperationalUpdate,
  type PhotoRef,
  type PhysicalTraits,
  type Sighting,
  type SightingType,
  type Species,
  type User,
  type UserPreferences,
  DEFAULT_USER_PREFERENCES,
} from '@/domain';

import { toMobileCondition, toMobileStatus, toWebCondition } from './statusMap';

const SPECIES: readonly Species[] = ['dog', 'cat', 'other'];
const SIGHTING_TYPES: readonly SightingType[] = ['initial_report', 'still_present', 'seen_again', 'not_found'];
const LOCATION_SOURCES: readonly LocationSource[] = ['device', 'address', 'manual'];

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asNullableString(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

export function toStoredLocation(location: GeoLocation, cityId: string) {
  return {
    coordinates: location.coordinates,
    description: location.description,
    accuracyMeters: location.accuracyMeters,
    source: location.source,
    neighborhood: null as string | null,
    cityId,
  };
}

export function locationFrom(value: unknown): GeoLocation {
  const data = (value ?? {}) as Record<string, unknown>;
  const coordinates = data.coordinates as { latitude?: unknown; longitude?: unknown } | null;
  const latitude = coordinates?.latitude;
  const longitude = coordinates?.longitude;
  return {
    coordinates:
      typeof latitude === 'number' && typeof longitude === 'number' ? { latitude, longitude } : null,
    description: asNullableString(data.description),
    accuracyMeters: typeof data.accuracyMeters === 'number' ? data.accuracyMeters : null,
    source: oneOf(data.source, LOCATION_SOURCES, 'manual'),
  };
}

function photoFrom(data: Record<string, unknown>, uriKey: string): PhotoRef | null {
  const nested = data.photo as { uri?: unknown; width?: unknown; height?: unknown } | null;
  if (nested && typeof nested.uri === 'string' && nested.uri.length > 0) {
    return {
      uri: nested.uri,
      width: typeof nested.width === 'number' ? nested.width : null,
      height: typeof nested.height === 'number' ? nested.height : null,
    };
  }
  const uri = asNullableString(data[uriKey]);
  return uri ? { uri, width: null, height: null } : null;
}

function traitsFrom(value: unknown, fallback?: Record<string, unknown>): PhysicalTraits {
  const data = (value ?? {}) as Record<string, unknown>;
  const root = fallback ?? {};
  const rawColors = Array.isArray(data.colors) ? data.colors : Array.isArray(root.colors) ? root.colors : [];
  const colors = rawColors.filter((color): color is AnimalColor => ANIMAL_COLORS.includes(color as AnimalColor));
  const sizeValue = data.size ?? root.size;
  return {
    colors,
    size: ANIMAL_SIZES.includes(sizeValue as AnimalSize) ? (sizeValue as AnimalSize) : null,
    coat: oneOf(data.coat ?? root.coat, COAT_LENGTHS, 'unknown') as CoatLength,
    ageGroup: oneOf(data.ageGroup ?? root.ageGroup, AGE_GROUPS, 'unknown') as AgeGroup,
    hasCollar: data.hasCollar === true || root.hasCollar === true,
    distinctiveMarks: asNullableString(data.distinctiveMarks ?? root.distinctiveMarks),
  };
}

export function occurrenceFrom(id: string, data: Record<string, unknown>): Occurrence {
  const createdAt = asString(data.createdAt, new Date(0).toISOString());
  const location = locationFrom(data.location);
  const lastKnown = data.lastKnownLocation ? locationFrom(data.lastKnownLocation) : location;
  return {
    id,
    species: oneOf(data.species, SPECIES, 'other'),
    photo: photoFrom(data, 'primaryPhotoUri'),
    traits: traitsFrom(data.traits, data),
    description: asNullableString(data.description),
    location,
    lastKnownLocation: lastKnown,
    observedCondition: toMobileCondition(data.observedCondition),
    observedConditionNote: asNullableString(data.observedConditionNote),
    authorId: asString(data.authorId ?? data.createdByCitizenId),
    createdAt,
    lastSightedAt: asString(data.lastSightedAt ?? data.lastSightingAt, createdAt),
    operationalStatus: toMobileStatus(data.operationalStatus),
    updatedAt: asString(data.updatedAt, createdAt),
    isDemo: data.isDemo === true,
  };
}

export function occurrenceToWrite(occurrence: Occurrence, cityId: string) {
  return {
    id: occurrence.id,
    organizationScopeId: '',
    cityId,
    species: occurrence.species,
    photo: occurrence.photo,
    primaryPhotoUri: occurrence.photo?.uri ?? null,
    traits: occurrence.traits,
    description: occurrence.description,
    location: toStoredLocation(occurrence.location, cityId),
    lastKnownLocation: toStoredLocation(occurrence.lastKnownLocation, cityId),
    observedCondition: toWebCondition(occurrence.observedCondition),
    observedConditionNote: occurrence.observedConditionNote,
    authorId: occurrence.authorId,
    createdByCitizenId: occurrence.authorId,
    createdAt: occurrence.createdAt,
    lastSightedAt: occurrence.lastSightedAt,
    lastSightingAt: occurrence.lastSightedAt,
    operationalStatus: 'registered',
    priority: 'unrated',
    priorityReason: null,
    assignedToUserId: null,
    updatedAt: occurrence.updatedAt,
    isDemo: false,
  };
}

export function sightingFrom(id: string, data: Record<string, unknown>): Sighting {
  const createdAt = asString(data.createdAt, new Date(0).toISOString());
  return {
    id,
    occurrenceId: asString(data.occurrenceId),
    authorId: asString(data.authorId ?? data.createdByUserId),
    type: oneOf(data.type, SIGHTING_TYPES, 'seen_again'),
    observedAt: asString(data.observedAt, createdAt),
    location: data.location ? locationFrom(data.location) : null,
    description: asNullableString(data.description),
    photo: photoFrom(data, 'photoUri'),
    createdAt,
  };
}

export function sightingToWrite(sighting: Sighting, cityId: string) {
  return {
    id: sighting.id,
    occurrenceId: sighting.occurrenceId,
    authorId: sighting.authorId,
    createdByUserId: sighting.authorId,
    actorKind: 'citizen',
    type: sighting.type,
    observedAt: sighting.observedAt,
    location: sighting.location ? toStoredLocation(sighting.location, cityId) : null,
    description: sighting.description,
    photo: sighting.photo,
    photoUri: sighting.photo?.uri ?? null,
    cityId,
    createdAt: sighting.createdAt,
  };
}

export function updateFrom(id: string, data: Record<string, unknown>): OperationalUpdate {
  const role = data.actorRole === 'authorized_protector' ? 'authorized_protector' : 'organization';
  return {
    id,
    occurrenceId: asString(data.occurrenceId),
    status: toMobileStatus(data.status),
    note: asNullableString(data.note),
    photoUri: asNullableString(data.photoUri),
    actorRole: role,
    actorName: asString(data.actorName, 'Equipe'),
    organizationId: asNullableString(data.organizationId),
    createdAt: asString(data.createdAt, new Date(0).toISOString()),
  };
}

function campaignKind(value: unknown): CampaignKind {
  const raw = String(value ?? '').toLowerCase();
  if (raw.includes('vacin') || raw === 'vaccination') return 'vaccination';
  if (raw.includes('castr') || raw.includes('spay') || raw.includes('neuter')) return 'spay_neuter';
  return 'general';
}

/** Datas gravadas como AAAA-MM-DD valem até o fim daquele dia no fuso local. */
function campaignEnded(endsAt: string, now: Date): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(endsAt);
  if (!match) return new Date(endsAt).getTime() < now.getTime();
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const end = new Date(year, month - 1, day, 23, 59, 59, 999);
  return end.getTime() < now.getTime();
}

export function campaignFrom(id: string, data: Record<string, unknown>, now: Date): Campaign | null {
  if (data.status !== 'published') return null;
  const endsAt = asNullableString(data.endDate ?? data.endsAt);
  if (endsAt && campaignEnded(endsAt, now)) return null;
  const cover = asNullableString(data.coverImageUri);
  return {
    id,
    kind: campaignKind(data.kind ?? data.category),
    title: asString(data.title, 'Campanha'),
    description: asString(data.description),
    objective: asNullableString(data.objective),
    audience: asNullableString(data.audience),
    category: asNullableString(data.category),
    eventDate: asString(data.startDate ?? data.eventDate ?? data.createdAt, now.toISOString()),
    endsAt,
    banner: cover ? { uri: cover, width: null, height: null } : null,
    active: true,
  };
}

const ADOPTION_SEXES: readonly AdoptionSex[] = ['male', 'female', 'unknown'];
const ADOPTION_AGES: readonly AdoptionAgeGroup[] = ['puppy', 'young', 'adult', 'senior', 'unknown'];
const ADOPTION_SIZES: readonly AdoptionSize[] = ['small', 'medium', 'large', 'unknown'];

/** Só perfis disponíveis e completos viram cards no app. */
export function adoptionFrom(id: string, data: Record<string, unknown>): AdoptionProfile | null {
  if (data.status !== 'available') return null;
  const name = asString(data.name).trim();
  const cityId = asString(data.cityId);
  const photos = Array.isArray(data.photos)
    ? data.photos.filter((uri): uri is string => typeof uri === 'string' && uri.startsWith('https://'))
    : [];
  const whatsapp = asNullableString(data.contactWhatsapp);
  const instagram = asNullableString(data.contactInstagram);
  if (!name || !cityId || photos.length === 0 || (!whatsapp && !instagram)) return null;
  const care = (data.care ?? {}) as Record<string, unknown>;
  return {
    id,
    organizationId: asString(data.organizationId),
    organizationName: asString(data.organizationName, 'Organização'),
    organizationLogoUri: asNullableString(data.organizationLogoUri),
    cityId,
    cityName: asString(data.cityName),
    species: oneOf(data.species, SPECIES, 'other'),
    name,
    photos: photos.map((uri) => ({ uri, width: null, height: null })),
    description: asString(data.description),
    rescuedAt: asString(data.rescuedAt),
    sex: oneOf(data.sex, ADOPTION_SEXES, 'unknown'),
    ageGroup: oneOf(data.ageGroup, ADOPTION_AGES, 'unknown'),
    size: oneOf(data.size, ADOPTION_SIZES, 'unknown'),
    care: {
      vaccinated: care.vaccinated === true,
      neutered: care.neutered === true,
      dewormed: care.dewormed === true,
      microchipped: care.microchipped === true,
    },
    careNotes: asNullableString(data.careNotes),
    notes: asNullableString(data.notes),
    contactWhatsapp: whatsapp,
    contactInstagram: instagram,
    publishedAt: asString(data.publishedAt ?? data.updatedAt),
  };
}

function homeCityFrom(data: Record<string, unknown>): User['city'] {
  const id = asNullableString(data.cityId);
  const name = asNullableString(data.cityName);
  const stateCode = asNullableString(data.stateCode);
  if (!id || !name || !stateCode) return null;
  return { id, name, stateCode };
}

export function userFrom(id: string, data: Record<string, unknown>): User {
  return {
    id,
    displayName: asString(data.displayName),
    email: asNullableString(data.email),
    phone: asNullableString(data.phone),
    photoUri: asNullableString(data.photoUri),
    city: homeCityFrom(data),
    createdAt: asString(data.createdAt, new Date(0).toISOString()),
  };
}

export function preferencesFrom(value: unknown): UserPreferences {
  const data = (value ?? {}) as Partial<UserPreferences>;
  return {
    autoRequestLocation: data.autoRequestLocation ?? DEFAULT_USER_PREFERENCES.autoRequestLocation,
  };
}
