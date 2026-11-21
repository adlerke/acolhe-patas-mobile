import type {
  AdoptionAgeGroup,
  AdoptionCareKey,
  AdoptionProfile,
  AdoptionSex,
  AdoptionSize,
  Species,
} from '@/domain';

export const adoptionSpeciesLabel: Record<Species, string> = {
  dog: 'Cão',
  cat: 'Gato',
  other: 'Outro',
};

export const adoptionSexLabel: Record<AdoptionSex, string> = {
  male: 'Macho',
  female: 'Fêmea',
  unknown: 'Não informado',
};

export const adoptionAgeLabel: Record<AdoptionAgeGroup, string> = {
  puppy: 'Filhote',
  young: 'Jovem',
  adult: 'Adulto',
  senior: 'Idoso',
  unknown: 'Não informada',
};

export const adoptionSizeLabel: Record<AdoptionSize, string> = {
  small: 'Pequeno',
  medium: 'Médio',
  large: 'Grande',
  unknown: 'Não informado',
};

export const adoptionCareLabel: Record<AdoptionCareKey, string> = {
  vaccinated: 'Vacinado',
  neutered: 'Castrado',
  dewormed: 'Vermifugado',
  microchipped: 'Microchipado',
};

/** Datas só com dia (AAAA-MM-DD) viram meio-dia local para não trocar de dia pelo fuso. */
export function rescueDateIso(value: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value;
}

/** Linha curta do card: espécie, idade e sexo, sem os valores "não informado". */
export function adoptionSummary(profile: Pick<AdoptionProfile, 'species' | 'ageGroup' | 'sex'>): string {
  return [
    adoptionSpeciesLabel[profile.species],
    profile.ageGroup === 'unknown' ? null : adoptionAgeLabel[profile.ageGroup],
    profile.sex === 'unknown' ? null : adoptionSexLabel[profile.sex],
  ]
    .filter(Boolean)
    .join(' · ');
}
