import type { Campaign, PhotoRef } from '@/domain';

function banner(key: string): PhotoRef {
  return { uri: `demo-asset://${key}`, width: 1200, height: 630 };
}

/**
 * Campanhas fictícias que simulam a resposta de uma API. Datas relativas a `now`
 * para manter exemplos ativos na demonstração.
 */
export function createDemoCampaigns(now: Date): Campaign[] {
  const inDays = (days: number) => new Date(now.getTime() + days * 86_400_000).toISOString();
  const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();

  return [
    {
      id: 'camp_demo_vacina',
      kind: 'vaccination',
      title: 'Vacinação antirrábica gratuita',
      description:
        'Posto móvel com vacinação para cães e gatos. Leve o animal em caixa de transporte ou com coleira. Dados fictícios para demonstração.',
      objective: 'Ampliar a cobertura vacinal de cães e gatos.',
      audience: 'Moradores da cidade',
      category: 'Vacinação',
      eventDate: inDays(12),
      endsAt: inDays(12),
      banner: banner('campaign-vacina'),
      active: true,
    },
    {
      id: 'camp_demo_castra',
      kind: 'spay_neuter',
      title: 'Mutirão de castração solidária',
      description:
        'Inscrições presenciais no dia do evento, por ordem de chegada. Prioridade para animais de rua acolhidos por protetores cadastrados (referência fictícia).',
      objective: 'Reduzir a reprodução descontrolada.',
      audience: 'Protetores e famílias',
      category: 'Castração',
      eventDate: inDays(28),
      endsAt: inDays(29),
      banner: banner('campaign-castra'),
      active: true,
    },
    {
      id: 'camp_demo_geral',
      kind: 'general',
      title: 'Feira de adoção responsável',
      description:
        'Encontro com ONGs parceiras para adoção, orientação e doação de ração. Local e horários são apenas ilustrativos nesta versão de demonstração.',
      objective: 'Incentivar a adoção responsável.',
      audience: 'Público geral',
      category: 'Adoção',
      eventDate: inDays(45),
      endsAt: null,
      banner: banner('campaign-geral'),
      active: true,
    },
    {
      id: 'camp_demo_encerrada',
      kind: 'general',
      title: 'Campanha encerrada (não deve aparecer)',
      description: 'Registro antigo usado apenas para validar o filtro de campanhas ativas.',
      objective: null,
      audience: null,
      category: null,
      eventDate: daysAgo(30),
      endsAt: daysAgo(20),
      banner: null,
      active: false,
    },
  ];
}
