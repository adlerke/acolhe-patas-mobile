import { matchOrganizationByName, type PublicOrganization } from '@/domain';

const ORGANIZATION: PublicOrganization = {
  id: 'org_acolhe_estancia',
  name: 'ONG Acolhe Estância',
  cityId: 'estancia-se',
  cityName: 'Estância',
  stateCode: 'SE',
  responsibleName: null,
  phone: null,
  addressLine: null,
  logoUri: null,
  instagram: null,
  facebook: null,
  whatsapp: null,
};

describe('matchOrganizationByName', () => {
  it('liga o histórico antigo quando o nome ainda é o mesmo', () => {
    expect(matchOrganizationByName([ORGANIZATION], '  ong acolhe estância  ')?.id).toBe(ORGANIZATION.id);
  });

  it('não liga um nome que não existe mais', () => {
    expect(matchOrganizationByName([ORGANIZATION], 'Coletivo Patas do Bairro')).toBeNull();
  });
});
