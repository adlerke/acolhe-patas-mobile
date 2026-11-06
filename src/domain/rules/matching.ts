import {
  ANIMAL_SIZES,
  type GeoLocation,
  type Occurrence,
  type OperationalStatus,
  type PhysicalTraits,
  type Species,
} from '../models';
import { distanceInMeters } from './distance';

/**
 * Verificação de possíveis duplicidades, executada somente no final do cadastro.
 * É uma heurística simples sobre espécie, características e proximidade: o
 * resultado NÃO confirma que se trata do mesmo animal — quem decide é o cidadão.
 */

export interface MatchCriteria {
  readonly species: Species;
  readonly traits: PhysicalTraits;
  readonly location: GeoLocation | null;
}

export type MatchReason =
  | 'same_species'
  | 'similar_colors'
  | 'same_size'
  | 'same_coat'
  | 'same_age_group'
  | 'collar'
  | 'nearby';

export interface PossibleMatch {
  readonly occurrence: Occurrence;
  /** 0..1 — apenas para ordenação; não é exibido como probabilidade. */
  readonly score: number;
  /** `null` quando alguma das partes não possui coordenadas válidas. */
  readonly distanceMeters: number | null;
  readonly reasons: readonly MatchReason[];
}

export interface MatchOptions {
  readonly maxDistanceMeters: number;
  readonly minScore: number;
  readonly limit: number;
}

export const DEFAULT_MATCH_OPTIONS: MatchOptions = {
  maxDistanceMeters: 400,
  minScore: 0.24,
  limit: 8,
};

/** Ocorrências encerradas não recebem novos avistamentos e, por isso, não são sugeridas. */
export const STATUSES_EXCLUDED_FROM_MATCHING: readonly OperationalStatus[] = ['closed', 'cancelled', 'rescued'];

const WEIGHTS = {
  colors: 0.35,
  size: 0.15,
  coat: 0.1,
  ageGroup: 0.05,
  collar: 0.05,
} as const;

function proximityScore(distance: number): number {
  if (distance <= 300) return 0.3;
  if (distance <= 1_000) return 0.22;
  if (distance <= 2_500) return 0.14;
  return 0.07;
}

function closestDistance(criteria: MatchCriteria, occurrence: Occurrence): number | null {
  const origin = criteria.location?.coordinates ?? null;
  const distances = [
    distanceInMeters(origin, occurrence.location.coordinates),
    distanceInMeters(origin, occurrence.lastKnownLocation.coordinates),
  ].filter((value): value is number => value !== null);
  return distances.length > 0 ? Math.min(...distances) : null;
}

export function evaluateMatch(
  criteria: MatchCriteria,
  occurrence: Occurrence,
  options: MatchOptions = DEFAULT_MATCH_OPTIONS,
): PossibleMatch | null {
  if (occurrence.species !== criteria.species) return null;
  if (STATUSES_EXCLUDED_FROM_MATCHING.includes(occurrence.operationalStatus)) return null;

  const reasons: MatchReason[] = ['same_species'];
  let score = 0.14;

  const distance = closestDistance(criteria, occurrence);
  if (distance === null || distance > options.maxDistanceMeters) return null;
  score += proximityScore(distance);
  reasons.push('nearby');

  const a = criteria.traits;
  const b = occurrence.traits;

  if (a.colors.length > 0 && b.colors.length > 0) {
    const setB = new Set(b.colors);
    const intersection = a.colors.filter((color) => setB.has(color)).length;
    if (intersection > 0) {
      const union = new Set([...a.colors, ...b.colors]).size;
      score += WEIGHTS.colors * (intersection / union);
      reasons.push('similar_colors');
    } else {
      score -= 0.06;
    }
  }

  if (a.size !== null && b.size !== null) {
    const gap = Math.abs(ANIMAL_SIZES.indexOf(a.size) - ANIMAL_SIZES.indexOf(b.size));
    if (gap === 0) {
      score += WEIGHTS.size;
      reasons.push('same_size');
    } else if (gap === 1) {
      score += WEIGHTS.size * 0.45;
    } else {
      score -= 0.05;
    }
  }

  if (a.coat !== 'unknown' && b.coat !== 'unknown') {
    if (a.coat === b.coat) {
      score += WEIGHTS.coat;
      reasons.push('same_coat');
    } else {
      score -= WEIGHTS.coat / 2;
    }
  }

  if (a.ageGroup !== 'unknown' && b.ageGroup !== 'unknown') {
    if (a.ageGroup === b.ageGroup) {
      score += WEIGHTS.ageGroup;
      reasons.push('same_age_group');
    } else if (
      (a.ageGroup === 'young' && b.ageGroup === 'senior') ||
      (a.ageGroup === 'senior' && b.ageGroup === 'young')
    ) {
      score -= WEIGHTS.ageGroup * 2;
    }
  }

  // Coleiras se perdem; a ausência não penaliza, apenas a presença em ambos soma.
  if (a.hasCollar && b.hasCollar) {
    score += WEIGHTS.collar;
    reasons.push('collar');
  }

  const normalized = Math.max(0, Math.min(1, score));
  if (normalized < options.minScore) return null;

  return { occurrence, score: normalized, distanceMeters: distance, reasons };
}

export function rankPossibleMatches(
  criteria: MatchCriteria,
  candidates: readonly Occurrence[],
  options: MatchOptions = DEFAULT_MATCH_OPTIONS,
): PossibleMatch[] {
  return candidates
    .map((candidate) => evaluateMatch(criteria, candidate, options))
    .filter((match): match is PossibleMatch => match !== null)
    .sort((x, y) => {
      if (y.score !== x.score) return y.score - x.score;
      if (x.distanceMeters !== null && y.distanceMeters !== null) return x.distanceMeters - y.distanceMeters;
      if (x.distanceMeters !== null) return -1;
      if (y.distanceMeters !== null) return 1;
      return y.occurrence.lastSightedAt.localeCompare(x.occurrence.lastSightedAt);
    })
    .slice(0, options.limit);
}
