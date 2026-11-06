import { fail, ok, type OrganizationDirectory, type PublicOrganization, type Result } from '@/domain';

const DEMO_ORGANIZATIONS: readonly PublicOrganization[] = [
  {
    id: 'org_acolhe_estancia',
    name: 'ONG Acolhe Estância',
    cityId: 'estancia-se',
    cityName: 'Estância',
    stateCode: 'SE',
    responsibleName: 'Marina Silva',
    phone: '(79) 3521-0000',
    addressLine: 'Rua Senador José Menino, 120 — Centro',
    logoUri: null,
    instagram: 'acolheestancia',
    facebook: null,
    whatsapp: '557935210000',
  },
];

function byName(items: readonly PublicOrganization[]): PublicOrganization[] {
  return [...items].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

export class MockOrganizationDirectory implements OrganizationDirectory {
  async listByCity(cityId: string): Promise<Result<PublicOrganization[]>> {
    return ok(byName(DEMO_ORGANIZATIONS.filter((organization) => organization.cityId === cityId)));
  }

  async listAll(): Promise<Result<PublicOrganization[]>> {
    return ok(byName(DEMO_ORGANIZATIONS));
  }

  async getById(id: string): Promise<Result<PublicOrganization>> {
    const organization = DEMO_ORGANIZATIONS.find((item) => item.id === id);
    return organization ? ok(organization) : fail('not_found', 'Organização não encontrada.');
  }
}
