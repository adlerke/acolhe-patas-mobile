import { distanceInMeters } from '@/domain';

describe('distanceInMeters', () => {
  it('calcula Haversine entre dois pontos válidos', () => {
    const origin = { latitude: -23.5717, longitude: -46.6297 };
    const nearby = { latitude: -23.5717, longitude: -46.6248 };
    const meters = distanceInMeters(origin, nearby);
    expect(meters).not.toBeNull();
    expect(meters!).toBeGreaterThan(450);
    expect(meters!).toBeLessThan(550);
  });

  it('retorna null quando alguma coordenada é inválida ou ausente', () => {
    const valid = { latitude: -23.5717, longitude: -46.6297 };
    expect(distanceInMeters(null, valid)).toBeNull();
    expect(distanceInMeters(valid, undefined)).toBeNull();
    expect(distanceInMeters({ latitude: 91, longitude: 0 }, valid)).toBeNull();
    expect(distanceInMeters(valid, { latitude: 0, longitude: 181 })).toBeNull();
  });

  it('mede cerca de 360 km entre Aclimação e o Rio', () => {
    const aclimacao = { latitude: -23.5717, longitude: -46.6297 };
    const rio = { latitude: -22.9068, longitude: -43.1729 };
    const meters = distanceInMeters(aclimacao, rio);
    expect(meters).not.toBeNull();
    expect(meters!).toBeGreaterThan(350_000);
    expect(meters!).toBeLessThan(370_000);
  });
});
