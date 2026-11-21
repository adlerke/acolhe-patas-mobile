import {
  instagramHandle,
  instagramProfileHref,
  socialHref,
  whatsappAdoptionHref,
  whatsappDigits,
} from '@/shared/utils/contactLinks';

describe('links de contato', () => {
  it('coloca o DDI do Brasil no WhatsApp quando falta', () => {
    expect(whatsappDigits('(79) 99999-0000')).toBe('5579999990000');
    expect(whatsappDigits('+55 79 99999-0000')).toBe('5579999990000');
  });

  it('abre a conversa já com nome e ID do animal', () => {
    const href = whatsappAdoptionHref('5579999990000', 'Caramelo', 'AP-EST005');
    expect(href.startsWith('https://wa.me/5579999990000?text=')).toBe(true);
    const text = decodeURIComponent(href.split('?text=')[1] ?? '');
    expect(text).toContain('Caramelo');
    expect(text).toContain('AP-EST005');
  });

  it('codifica nomes com caracteres especiais', () => {
    const href = whatsappAdoptionHref('79999990000', 'Tom & Jerry?', 'AP-1');
    expect(href).not.toContain('&');
    expect(href).not.toContain(' ');
  });

  it('extrai o perfil do Instagram de @, nome ou link', () => {
    expect(instagramHandle('@acolhe.estancia')).toBe('acolhe.estancia');
    expect(instagramHandle('https://www.instagram.com/acolhe_estancia/?hl=pt')).toBe('acolhe_estancia');
    expect(instagramProfileHref('@acolhe.estancia')).toBe('https://instagram.com/acolhe.estancia');
  });

  it('mantém o comportamento dos links sociais das organizações', () => {
    expect(socialHref('instagram', 'https://instagram.com/x')).toBe('https://instagram.com/x');
    expect(socialHref('facebook', '@pagina')).toBe('https://facebook.com/pagina');
    expect(socialHref('whatsapp', '79 99999-0000')).toBe('https://wa.me/5579999990000');
  });
});
