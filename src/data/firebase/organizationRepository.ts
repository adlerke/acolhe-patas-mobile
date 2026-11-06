import { fail, ok, type OrganizationDirectory, type PublicOrganization, type Result } from '@/domain';

import { fromFirebaseError, listCollection, queryEquals, readDocument } from './native';

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function organizationFrom(id: string, data: Record<string, unknown>): PublicOrganization {
  return {
    id,
    name: text(data.name) ?? 'Organização',
    cityId: text(data.cityId) ?? '',
    cityName: text(data.cityName) ?? '',
    stateCode: text(data.stateCode) ?? '',
    responsibleName: text(data.responsibleName),
    phone: text(data.institutionalPhone),
    addressLine: text(data.addressLine),
    logoUri: text(data.logoUri),
    instagram: text(data.instagram),
    facebook: text(data.facebook),
    whatsapp: text(data.whatsapp),
  };
}

function byName(items: readonly PublicOrganization[]): PublicOrganization[] {
  return [...items].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

export class FirebaseOrganizationDirectory implements OrganizationDirectory {
  async listByCity(cityId: string): Promise<Result<PublicOrganization[]>> {
    try {
      const rows = await queryEquals('organizations', 'cityId', cityId);
      return ok(byName(rows.map((row) => organizationFrom(row.id, row.data))));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar as organizações.');
    }
  }

  async listAll(): Promise<Result<PublicOrganization[]>> {
    try {
      const rows = await listCollection('organizations');
      return ok(byName(rows.map((row) => organizationFrom(row.id, row.data))));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar as organizações.');
    }
  }

  async getById(id: string): Promise<Result<PublicOrganization>> {
    try {
      const row = await readDocument('organizations', id);
      if (!row) return fail('not_found', 'Organização não encontrada.');
      return ok(organizationFrom(row.id, row.data));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar a organização.');
    }
  }
}
