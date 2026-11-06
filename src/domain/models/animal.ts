export const SPECIES = ['dog', 'cat', 'other'] as const;
export type Species = (typeof SPECIES)[number];

export const ANIMAL_COLORS = [
  'black',
  'white',
  'brown',
  'caramel',
  'gray',
  'orange',
  'cream',
  'brindle',
  'spotted',
] as const;
export type AnimalColor = (typeof ANIMAL_COLORS)[number];

export const ANIMAL_SIZES = ['small', 'medium', 'large'] as const;
export type AnimalSize = (typeof ANIMAL_SIZES)[number];

export const COAT_LENGTHS = ['short', 'long', 'unknown'] as const;
export type CoatLength = (typeof COAT_LENGTHS)[number];

export const AGE_GROUPS = ['young', 'adult', 'senior', 'unknown'] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

export interface PhysicalTraits {
  readonly colors: readonly AnimalColor[];
  /** `null` quando o porte não se aplica (ex.: gatos) ou não foi informado. */
  readonly size: AnimalSize | null;
  readonly coat: CoatLength;
  readonly ageGroup: AgeGroup;
  readonly hasCollar: boolean;
  /** Marcas, cicatrizes, comportamento — texto livre e curto. */
  readonly distinctiveMarks: string | null;
}

/**
 * Condição observada pelo cidadão no momento do registro.
 * Não é um diagnóstico nem o estado oficial de atendimento.
 */
export const OBSERVED_CONDITIONS = [
  'apparently_well',
  'needs_help',
  'injured_or_at_risk',
  'unknown',
] as const;
export type ObservedCondition = (typeof OBSERVED_CONDITIONS)[number];

export function speciesUsesSize(species: Species): boolean {
  return species !== 'cat';
}
