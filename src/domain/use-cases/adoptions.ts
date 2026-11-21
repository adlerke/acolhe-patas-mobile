import type { AdoptionProfile } from '../models';
import type { AdoptionRepository } from '../repositories';
import { ok, type Result } from '../shared/result';

export const ADOPTION_UNAVAILABLE_MESSAGE = 'Este animal não está mais disponível para adoção.';

/** Sem cidade definida não há lista: a adoção é sempre local. */
export async function listAdoptions(
  deps: { readonly adoptions: AdoptionRepository },
  cityId: string | null,
): Promise<Result<AdoptionProfile[]>> {
  if (!cityId) return ok([]);
  return deps.adoptions.listAvailable(cityId);
}

export async function getAdoption(
  deps: { readonly adoptions: AdoptionRepository },
  id: string,
): Promise<Result<AdoptionProfile>> {
  return deps.adoptions.getById(id);
}
