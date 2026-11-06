const STATE_CODE_BY_SLUG: Record<string, string> = {
  ac: 'ac',
  acre: 'ac',
  al: 'al',
  alagoas: 'al',
  ap: 'ap',
  amapa: 'ap',
  am: 'am',
  amazonas: 'am',
  ba: 'ba',
  bahia: 'ba',
  ce: 'ce',
  ceara: 'ce',
  df: 'df',
  'distrito-federal': 'df',
  es: 'es',
  'espirito-santo': 'es',
  go: 'go',
  goias: 'go',
  ma: 'ma',
  maranhao: 'ma',
  mt: 'mt',
  'mato-grosso': 'mt',
  ms: 'ms',
  'mato-grosso-do-sul': 'ms',
  mg: 'mg',
  'minas-gerais': 'mg',
  pa: 'pa',
  para: 'pa',
  pb: 'pb',
  paraiba: 'pb',
  pr: 'pr',
  parana: 'pr',
  pe: 'pe',
  pernambuco: 'pe',
  pi: 'pi',
  piaui: 'pi',
  rj: 'rj',
  'rio-de-janeiro': 'rj',
  rn: 'rn',
  'rio-grande-do-norte': 'rn',
  rs: 'rs',
  'rio-grande-do-sul': 'rs',
  ro: 'ro',
  rondonia: 'ro',
  rr: 'rr',
  roraima: 'rr',
  sc: 'sc',
  'santa-catarina': 'sc',
  sp: 'sp',
  'sao-paulo': 'sp',
  se: 'se',
  sergipe: 'se',
  to: 'to',
  tocantins: 'to',
};

function slug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Identificador estável do município, no formato `estancia-se`. */
export function cityIdFromPlace(city: string, state: string): string | null {
  const citySlug = slug(city);
  const stateCode = STATE_CODE_BY_SLUG[slug(state)];
  if (!citySlug || !stateCode) return null;
  return `${citySlug}-${stateCode}`;
}
