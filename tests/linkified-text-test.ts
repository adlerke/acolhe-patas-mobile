// Mesma regra usada em LinkifiedText — validamos URLs comuns em descrições de campanha.

const URL_PATTERN =
  /https?:\/\/[^\s]+|www\.[^\s]+|\b[a-z0-9][-a-z0-9]*(?:\.[a-z0-9][-a-z0-9]*)+\.[a-z]{2,}(?::\d+)?(?:\/[^\s]*)?/gi;

function firstUrl(text: string): string | null {
  const match = URL_PATTERN.exec(text.trim());
  URL_PATTERN.lastIndex = 0;
  return match?.[0] ?? null;
}

describe('LinkifiedText', () => {
  it('detecta https, www e domínio sem protocolo', () => {
    expect(firstUrl('Inscrições: https://prefeitura.gov.br/vacina.')).toBe('https://prefeitura.gov.br/vacina.');
    expect(firstUrl('Veja www.exemplo.com.br')).toBe('www.exemplo.com.br');
    expect(firstUrl('Acesse acolhepatas.com.br/info')).toBe('acolhepatas.com.br/info');
  });

  it('ignora texto sem URL', () => {
    expect(firstUrl('Texto sem link')).toBeNull();
  });
});
