import type { ObservedCondition, PhysicalTraits, Species } from './animal';
import type { GeoLocation } from './location';
import type { OperationalStatus } from './operational';
import type { PhotoRef } from './photo';
import type { UserId } from './user';

export type OccurrenceId = string;

/** Registro principal de um animal em determinado contexto de identificação. */
export interface Occurrence {
  readonly id: OccurrenceId;
  readonly species: Species;
  readonly photo: PhotoRef | null;
  readonly traits: PhysicalTraits;
  readonly description: string | null;
  /** Local do registro inicial. */
  readonly location: GeoLocation;
  /** Último local onde o animal foi visto com localização informada. */
  readonly lastKnownLocation: GeoLocation;
  /** Observação do cidadão no momento do registro (não é diagnóstico). */
  readonly observedCondition: ObservedCondition;
  readonly observedConditionNote: string | null;
  readonly authorId: UserId;
  readonly createdAt: string;
  /** Último momento em que o animal foi efetivamente visto (registro ou avistamento positivo). */
  readonly lastSightedAt: string;
  /** Estado oficial — somente leitura para o cidadão. */
  readonly operationalStatus: OperationalStatus;
  readonly updatedAt: string;
  /** Marca registros que pertencem ao conjunto de demonstração. */
  readonly isDemo: boolean;
}

/** Dados que o cidadão informa ao registrar um animal. */
export interface NewOccurrenceInput {
  readonly species: Species;
  readonly photo: PhotoRef | null;
  readonly traits: PhysicalTraits;
  readonly description: string | null;
  readonly location: GeoLocation;
  readonly observedCondition: ObservedCondition;
  readonly observedConditionNote: string | null;
}
