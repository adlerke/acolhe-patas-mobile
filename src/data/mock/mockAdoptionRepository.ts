import {
  ADOPTION_UNAVAILABLE_MESSAGE,
  fail,
  ok,
  type AdoptionProfile,
  type AdoptionRepository,
  type PhotoRef,
  type Result,
} from '@/domain';

import type { MockRuntime } from './mockRuntime';

type DemoAdoption = AdoptionProfile & { readonly status: 'available' | 'adopted' };

function photo(key: string): PhotoRef {
  return { uri: `demo-asset://${key}`, width: null, height: null };
}

const ORGANIZATION = {
  organizationId: 'org_acolhe_estancia',
  organizationName: 'ONG Acolhe Estância',
  organizationLogoUri: null,
  cityId: 'estancia-se',
  cityName: 'Estância',
  contactWhatsapp: '557935210000',
  contactInstagram: 'acolheestancia',
} as const;

/** Perfis fictícios publicados pela organização de demonstração. Datas relativas a `now`. */
export function createDemoAdoptions(now: Date): DemoAdoption[] {
  const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();
  return [
    {
      ...ORGANIZATION,
      id: 'AP-EST005',
      species: 'dog',
      name: 'Caramelo',
      photos: [photo('dog-caramelo'), photo('dog-preto')],
      description: 'Dócil, se dá bem com outros cães e adora passear. Está pronto para um lar com quintal.',
      rescuedAt: daysAgo(20),
      sex: 'male',
      ageGroup: 'adult',
      size: 'medium',
      care: { vaccinated: true, neutered: true, dewormed: true, microchipped: false },
      careNotes: 'Vacina V10 e antirrábica em dia.',
      notes: 'Precisa de adaptação gradual com gatos.',
      publishedAt: daysAgo(2),
      status: 'available',
    },
    {
      ...ORGANIZATION,
      id: 'AP-EST006',
      species: 'cat',
      name: 'Frajola',
      photos: [photo('cat-frajola')],
      description: 'Filhote brincalhão e curioso. Usa a caixa de areia e já come ração seca.',
      rescuedAt: daysAgo(9),
      sex: 'female',
      ageGroup: 'puppy',
      size: 'small',
      care: { vaccinated: true, neutered: false, dewormed: true, microchipped: false },
      careNotes: 'Castração agendada para quando completar seis meses.',
      notes: null,
      contactInstagram: null,
      publishedAt: daysAgo(1),
      status: 'available',
    },
    {
      ...ORGANIZATION,
      id: 'AP-EST007',
      species: 'dog',
      name: 'Pretinha',
      photos: [photo('dog-preto')],
      description: 'Calma e carinhosa, gosta de ficar perto das pessoas. Ideal para apartamento.',
      rescuedAt: daysAgo(45),
      sex: 'female',
      ageGroup: 'senior',
      size: 'small',
      care: { vaccinated: true, neutered: true, dewormed: true, microchipped: true },
      careNotes: null,
      notes: 'Toma suplemento para as articulações.',
      contactWhatsapp: null,
      publishedAt: daysAgo(6),
      status: 'available',
    },
    {
      ...ORGANIZATION,
      id: 'AP-EST008',
      species: 'cat',
      name: 'Laranjinha',
      photos: [photo('cat-laranja')],
      description: 'Já encontrou uma família. Fica nos dados para conferir que adotados não aparecem.',
      rescuedAt: daysAgo(60),
      sex: 'male',
      ageGroup: 'young',
      size: 'small',
      care: { vaccinated: true, neutered: true, dewormed: true, microchipped: false },
      careNotes: null,
      notes: null,
      publishedAt: daysAgo(30),
      status: 'adopted',
    },
  ];
}

function toProfile(item: DemoAdoption): AdoptionProfile {
  const { status: _status, ...profile } = item;
  void _status;
  return profile;
}

export class MockAdoptionRepository implements AdoptionRepository {
  constructor(private readonly runtime: MockRuntime) {}

  listAvailable(cityId: string): Promise<Result<AdoptionProfile[]>> {
    return this.runtime.read(async () =>
      ok(
        createDemoAdoptions(new Date())
          .filter((item) => item.status === 'available' && item.cityId === cityId)
          .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
          .map(toProfile),
      ),
    );
  }

  getById(id: string): Promise<Result<AdoptionProfile>> {
    return this.runtime.read(async () => {
      const found = createDemoAdoptions(new Date()).find((item) => item.id === id && item.status === 'available');
      return found ? ok(toProfile(found)) : fail('not_found', ADOPTION_UNAVAILABLE_MESSAGE);
    });
  }
}
