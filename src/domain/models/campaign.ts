import type { PhotoRef } from './photo';

/** Tipos de campanha exibidos no aplicativo (conteúdo vindo de API no futuro). */
export const CAMPAIGN_KINDS = ['vaccination', 'spay_neuter', 'general'] as const;
export type CampaignKind = (typeof CAMPAIGN_KINDS)[number];

export type CampaignId = string;

export interface Campaign {
  readonly id: CampaignId;
  readonly kind: CampaignKind;
  readonly title: string;
  readonly description: string;
  readonly objective: string | null;
  readonly audience: string | null;
  readonly category: string | null;
  /** Data principal do evento ou início da campanha (ISO). */
  readonly eventDate: string;
  readonly endsAt: string | null;
  readonly banner: PhotoRef | null;
  readonly active: boolean;
}
