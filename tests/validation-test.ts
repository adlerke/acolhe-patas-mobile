import { geoLocationSchema, registrationSchema, sightingFormSchema } from '@/domain';

import { registration } from './helpers';

describe('validação do cadastro', () => {
  it('rejeita cadastro sem espécie, cores, local ou condição', () => {
    const parsed = registrationSchema.safeParse(registration({ species: null, colors: [], location: null, condition: null }));
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    const messages = parsed.error.issues.map((issue) => issue.message);
    expect(messages).toEqual(
      expect.arrayContaining([
        'Selecione a espécie do animal.',
        'Selecione ao menos uma cor predominante.',
        'Informe onde o animal foi encontrado.',
        'Selecione a condição que você observou.',
      ]),
    );
  });

  it('aceita cadastro mínimo válido', () => {
    expect(registrationSchema.safeParse(registration()).success).toBe(true);
  });

  it('aceita localização só com referência textual e recusa texto curto demais', () => {
    const textual = {
      coordinates: null,
      description: 'Em frente à floricultura',
      accuracyMeters: null,
      source: 'manual' as const,
    };
    expect(geoLocationSchema.safeParse(textual).success).toBe(true);
    expect(geoLocationSchema.safeParse({ ...textual, description: 'ab' }).success).toBe(false);
  });
});

describe('validação de avistamento', () => {
  it('exige o tipo observado', () => {
    const parsed = sightingFormSchema.safeParse({ type: null, description: '', location: null, photo: null });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(parsed.error.issues[0]?.message).toBe('Escolha o que você observou.');
  });

  it('exige local quando o animal foi visto em outro lugar', () => {
    const parsed = sightingFormSchema.safeParse({
      type: 'seen_again',
      description: '',
      location: null,
      photo: null,
    });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    expect(parsed.error.issues.some((issue) => issue.message.includes('Informe onde você viu'))).toBe(true);
  });

  it('permite "ainda está no local" sem nova localização', () => {
    expect(
      sightingFormSchema.safeParse({ type: 'still_present', description: '', location: null, photo: null }).success,
    ).toBe(true);
  });
});
