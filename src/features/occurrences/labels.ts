import type {
  AgeGroup,
  AnimalColor,
  AnimalSize,
  CoatLength,
  LocationSource,
  MatchReason,
  ObservedCondition,
  Occurrence,
  OperationalStatus,
  SightingType,
  Species,
} from '@/domain';
import type { BadgeTone, IconName } from '@/shared/components';

export const speciesLabels: Record<Species, string> = {
  dog: 'Cachorro',
  cat: 'Gato',
  other: 'Outro animal',
};

export const speciesIcons: Record<Species, IconName> = {
  dog: 'paw',
  cat: 'paw-outline',
  other: 'help-circle-outline',
};

export const colorLabels: Record<AnimalColor, string> = {
  black: 'Preto',
  white: 'Branco',
  brown: 'Marrom',
  caramel: 'Caramelo',
  gray: 'Cinza',
  orange: 'Laranja',
  cream: 'Creme',
  brindle: 'Tigrado',
  spotted: 'Malhado',
};

export const sizeLabels: Record<AnimalSize, string> = {
  small: 'Pequeno',
  medium: 'Médio',
  large: 'Grande',
};

export const coatLabels: Record<CoatLength, string> = {
  short: 'Pelo curto',
  long: 'Pelo longo',
  unknown: 'Não sei',
};

export const ageLabels: Record<AgeGroup, string> = {
  young: 'Filhote',
  adult: 'Adulto',
  senior: 'Idoso',
  unknown: 'Não sei',
};

export const conditionLabels: Record<ObservedCondition, { title: string; description: string; icon: IconName }> = {
  apparently_well: {
    title: 'Aparentemente bem',
    description: 'Sem sinais visíveis de ferimento ou sofrimento.',
    icon: 'happy-outline',
  },
  needs_help: {
    title: 'Precisando de ajuda',
    description: 'Parece com fome, sede, assustado ou abandonado.',
    icon: 'hand-left-outline',
  },
  injured_or_at_risk: {
    title: 'Ferido ou em situação de risco',
    description: 'Ferimento visível, dificuldade para andar ou perigo imediato.',
    icon: 'medkit-outline',
  },
  unknown: {
    title: 'Situação não identificada',
    description: 'Não foi possível avaliar a condição do animal.',
    icon: 'help-circle-outline',
  },
};

export const conditionTone: Record<ObservedCondition, BadgeTone> = {
  apparently_well: 'primary',
  needs_help: 'warning',
  injured_or_at_risk: 'danger',
  unknown: 'neutral',
};

export const operationalStatusLabels: Record<OperationalStatus, { label: string; description: string; tone: BadgeTone }> = {
  registered: {
    label: 'Registrada',
    description: 'Ainda sem equipe. O registro não garante atendimento.',
    tone: 'neutral',
  },
  in_analysis: {
    label: 'Em análise',
    description: 'Uma organização assumiu o caso e está analisando.',
    tone: 'info',
  },
  in_triage: {
    label: 'Em triagem',
    description: 'A organização está triando este caso.',
    tone: 'accent',
  },
  in_care: {
    label: 'Em atendimento',
    description: 'A organização informou que o atendimento está em andamento.',
    tone: 'primary',
  },
  closed: {
    label: 'Encerrada',
    description: 'A organização encerrou esta ocorrência. Ela não recebe novos avistamentos.',
    tone: 'neutral',
  },
  cancelled: {
    label: 'Cancelada',
    description: 'A organização cancelou esta ocorrência. Ela não recebe novos avistamentos.',
    tone: 'warning',
  },
  rescued: {
    label: 'Resgate concluído',
    description: 'A organização concluiu o resgate com sucesso. Ela não recebe novos avistamentos.',
    tone: 'primary',
  },
};

export const sightingTypeLabels: Record<SightingType, { title: string; description: string; icon: IconName }> = {
  initial_report: {
    title: 'Registro inicial',
    description: 'Ocorrência registrada no aplicativo.',
    icon: 'flag-outline',
  },
  still_present: {
    title: 'Ainda está no local',
    description: 'O animal continua no local informado.',
    icon: 'location-outline',
  },
  seen_again: {
    title: 'Visto em outro local',
    description: 'O animal foi visto novamente em um local diferente.',
    icon: 'navigate-outline',
  },
  not_found: {
    title: 'Não foi mais encontrado',
    description: 'O animal não estava no local. Isso não indica resgate, adoção ou atendimento.',
    icon: 'eye-off-outline',
  },
};

export const locationSourceLabels: Record<LocationSource, string> = {
  device: 'Localização do aparelho',
  address: 'Endereço informado',
  manual: 'Informada manualmente',
};

export const matchReasonLabels: Record<MatchReason, string> = {
  same_species: 'Mesma espécie',
  similar_colors: 'Cores semelhantes',
  same_size: 'Mesmo porte',
  same_coat: 'Mesmo tipo de pelo',
  same_age_group: 'Mesma faixa de idade',
  collar: 'Ambos com coleira',
  nearby: 'Registrado nas proximidades',
};

export function describeColors(colors: readonly AnimalColor[]): string {
  return colors.map((c) => colorLabels[c].toLowerCase()).join(', ');
}

/** Ex.: "Cachorro caramelo" ou "Gato preto, branco". */
export function occurrenceTitle(occurrence: Pick<Occurrence, 'species' | 'traits'>): string {
  const colors = describeColors(occurrence.traits.colors);
  return colors ? `${speciesLabels[occurrence.species]} ${colors}` : speciesLabels[occurrence.species];
}

export function describeTraits(occurrence: Pick<Occurrence, 'traits'>): string {
  const { traits } = occurrence;
  const parts = [
    traits.size ? `porte ${sizeLabels[traits.size].toLowerCase()}` : null,
    traits.coat !== 'unknown' ? coatLabels[traits.coat].toLowerCase() : null,
    traits.ageGroup !== 'unknown' ? ageLabels[traits.ageGroup].toLowerCase() : null,
    traits.hasCollar ? 'com coleira' : null,
  ].filter((part): part is string => part !== null);
  return parts.length > 0 ? parts.join(' · ') : 'Características não informadas';
}
