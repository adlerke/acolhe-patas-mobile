import { getCampaign, listActiveCampaigns } from '@/domain';

import { createTestServices } from './helpers';

describe('campanhas', () => {
  it('retorna campanhas ativas na demonstração padrão', async () => {
    const services = createTestServices({ mockBehavior: { latencyMs: 0, emptyCampaigns: false } });
    const result = await listActiveCampaigns(services, 'estancia-se');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.length).toBeGreaterThan(0);
    expect(result.value.every((item) => item.id !== 'camp_demo_encerrada')).toBe(true);
  });

  it('retorna lista vazia quando a API simulada não tem campanhas', async () => {
    const services = createTestServices({ mockBehavior: { latencyMs: 0, emptyCampaigns: true } });
    const result = await listActiveCampaigns(services, 'estancia-se');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toHaveLength(0);
  });

  it('abre o detalhe de uma campanha ativa', async () => {
    const services = createTestServices({ mockBehavior: { latencyMs: 0, emptyCampaigns: false } });
    const result = await getCampaign(services, 'camp_demo_vacina');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.title).toContain('Vacinação');
    expect(result.value.objective).toBeTruthy();
  });

  it('não abre campanha encerrada', async () => {
    const services = createTestServices({ mockBehavior: { latencyMs: 0, emptyCampaigns: false } });
    const result = await getCampaign(services, 'camp_demo_encerrada');
    expect(result.ok).toBe(false);
  });
});
