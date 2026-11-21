import type { Species } from './animal';
import type { PhotoRef } from './photo';

export type AdoptionSex = 'male' | 'female' | 'unknown';
export type AdoptionAgeGroup = 'puppy' | 'young' | 'adult' | 'senior' | 'unknown';
export type AdoptionSize = 'small' | 'medium' | 'large' | 'unknown';

export const ADOPTION_CARE_KEYS = ['vaccinated', 'neutered', 'dewormed', 'microchipped'] as const;
export type AdoptionCareKey = (typeof ADOPTION_CARE_KEYS)[number];
export type AdoptionCare = Readonly<Record<AdoptionCareKey, boolean>>;

/**
 * Animal resgatado que uma organização liberou para adoção. O id é o mesmo do
 * registro original ("ID do animal"); o perfil não traz localização nem autor.
 */
export interface AdoptionProfile {
  readonly id: string;
  readonly organizationId: string;
  readonly organizationName: string;
  readonly organizationLogoUri: string | null;
  readonly cityId: string;
  readonly cityName: string;
  readonly species: Species;
  readonly name: string;
  readonly photos: readonly PhotoRef[];
  readonly description: string;
  readonly rescuedAt: string;
  readonly sex: AdoptionSex;
  readonly ageGroup: AdoptionAgeGroup;
  readonly size: AdoptionSize;
  readonly care: AdoptionCare;
  readonly careNotes: string | null;
  readonly notes: string | null;
  readonly contactWhatsapp: string | null;
  readonly contactInstagram: string | null;
  readonly publishedAt: string;
}
