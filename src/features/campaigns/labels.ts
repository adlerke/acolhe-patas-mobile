import type { Campaign, CampaignKind } from '@/domain';
import { formatDate } from '@/shared/utils/format';

export const campaignKindLabels: Record<CampaignKind, string> = {
  vaccination: 'Vacinação',
  spay_neuter: 'Castração',
  general: 'Campanha geral',
};

export function campaignCategoryLabel(campaign: Pick<Campaign, 'kind' | 'category'>): string {
  const category = campaign.category?.trim();
  return category && category.length > 0 ? category : campaignKindLabels[campaign.kind];
}

/** Datas gravadas como AAAA-MM-DD não passam pelo fuso. */
export function formatCampaignDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  return formatDate(value);
}
