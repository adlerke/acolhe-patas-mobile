import { ADOPTION_UNAVAILABLE_MESSAGE, getAdoption, listAdoptions } from '@/domain';
import { adoptionFrom } from '@/data/firebase/documents';

import { createTestServices } from './helpers';

describe('adoção', () => {
  const services = () => createTestServices({ mockBehavior: { latencyMs: 0 } });

  it('lista só os animais disponíveis da cidade, do mais recente ao mais antigo', async () => {
    const result = await listAdoptions(services(), 'estancia-se');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.length).toBeGreaterThan(0);
    expect(result.value.every((item) => item.cityId === 'estancia-se')).toBe(true);
    expect(result.value.some((item) => item.id === 'AP-EST008')).toBe(false);
    const published = result.value.map((item) => item.publishedAt);
    expect(published).toEqual([...published].sort().reverse());
  });

  it('não mostra animais de outra cidade nem sem cidade definida', async () => {
    const other = await listAdoptions(services(), 'aracaju-se');
    expect(other.ok && other.value).toEqual([]);
    const none = await listAdoptions(services(), null);
    expect(none.ok && none.value).toEqual([]);
  });

  it('abre o perfil com ID, contatos e cuidados', async () => {
    const result = await getAdoption(services(), 'AP-EST005');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.name).toBe('Caramelo');
    expect(result.value.photos.length).toBeGreaterThan(0);
    expect(result.value.contactWhatsapp ?? result.value.contactInstagram).toBeTruthy();
  });

  it('animal já adotado não abre mais', async () => {
    const result = await getAdoption(services(), 'AP-EST008');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('not_found');
    expect(result.error.message).toBe(ADOPTION_UNAVAILABLE_MESSAGE);
  });
});

describe('leitura do perfil no Firestore', () => {
  const valid = {
    status: 'available',
    name: 'Caramelo',
    cityId: 'estancia-se',
    cityName: 'Estância',
    organizationId: 'org_1',
    organizationName: 'ONG',
    species: 'dog',
    photos: ['https://firebasestorage.googleapis.com/v0/b/x/o/a.jpg', 'javascript:alert(1)', 42],
    description: 'Cão dócil.',
    rescuedAt: '2026-10-20',
    sex: 'male',
    ageGroup: 'adult',
    size: 'alien',
    care: { vaccinated: true, neutered: 'sim' },
    contactWhatsapp: '5579999990000',
    contactInstagram: null,
    publishedAt: '2026-11-01T10:00:00.000Z',
  };

  it('descarta fotos inválidas e valores fora da lista', () => {
    const profile = adoptionFrom('AP-1', valid);
    expect(profile).not.toBeNull();
    expect(profile?.photos.map((photo) => photo.uri)).toEqual([valid.photos[0]]);
    expect(profile?.size).toBe('unknown');
    expect(profile?.care).toEqual({ vaccinated: true, neutered: false, dewormed: false, microchipped: false });
  });

  it('ignora perfil fora do app, sem foto ou sem contato', () => {
    expect(adoptionFrom('AP-1', { ...valid, status: 'paused' })).toBeNull();
    expect(adoptionFrom('AP-1', { ...valid, photos: ['http://inseguro/a.jpg'] })).toBeNull();
    expect(adoptionFrom('AP-1', { ...valid, contactWhatsapp: null, contactInstagram: null })).toBeNull();
  });
});
