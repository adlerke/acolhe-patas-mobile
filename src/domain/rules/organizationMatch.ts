import type { PublicOrganization } from '../models';

function normalizeName(value: string): string {
  return value.trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ');
}

/** Organização cujo nome público ainda coincide com o texto gravado no histórico. */
export function matchOrganizationByName(
  organizations: readonly PublicOrganization[],
  actorName: string,
): PublicOrganization | null {
  const needle = normalizeName(actorName);
  if (needle.length < 2) return null;
  return organizations.find((organization) => normalizeName(organization.name) === needle) ?? null;
}
