import type { Campaign } from '../models';
import type { CampaignRepository } from '../repositories';
import type { Clock } from '../shared/runtime';
import type { Result } from '../shared/result';

export async function listActiveCampaigns(
  deps: { readonly campaigns: CampaignRepository; readonly clock: Clock },
  cityId: string | null,
): Promise<Result<Campaign[]>> {
  return deps.campaigns.listActive(deps.clock.now(), cityId);
}

export async function getCampaign(
  deps: { readonly campaigns: CampaignRepository; readonly clock: Clock },
  id: string,
): Promise<Result<Campaign>> {
  return deps.campaigns.getById(id, deps.clock.now());
}
