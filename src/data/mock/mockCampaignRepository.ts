import { fail, ok, type Campaign, type Result } from '@/domain';

import { createDemoCampaigns } from './demoCampaigns';
import type { MockRuntime } from './mockRuntime';

function isCampaignActive(campaign: Campaign, now: Date): boolean {
  if (!campaign.active) return false;
  const ends = campaign.endsAt ? new Date(campaign.endsAt).getTime() : null;
  if (ends !== null && ends < now.getTime()) return false;
  return true;
}

/** Simula um endpoint de campanhas ativas; no futuro, substituir por HTTP/Firebase. */
export class MockCampaignRepository {
  constructor(private readonly runtime: MockRuntime) {}

  listActive(now: Date, cityId: string | null): Promise<Result<Campaign[]>> {
    if (!cityId) return Promise.resolve(ok([]));
    return this.runtime.read(async () => {
      if (this.runtime.getSettings().emptyCampaigns) return ok([]);
      const items = createDemoCampaigns(now).filter((campaign) => isCampaignActive(campaign, now));
      return ok(items.sort((a, b) => a.eventDate.localeCompare(b.eventDate)));
    });
  }

  getById(id: string, now: Date): Promise<Result<Campaign>> {
    return this.runtime.read(async () => {
      if (this.runtime.getSettings().emptyCampaigns) return fail('not_found', 'Campanha não encontrada.');
      const found = createDemoCampaigns(now).find((campaign) => campaign.id === id && isCampaignActive(campaign, now));
      return found ? ok(found) : fail('not_found', 'Campanha não encontrada.');
    });
  }
}
