export interface PublicOrganization {
  readonly id: string;
  readonly name: string;
  readonly cityId: string;
  readonly cityName: string;
  readonly stateCode: string;
  readonly responsibleName: string | null;
  readonly phone: string | null;
  readonly addressLine: string | null;
  readonly logoUri: string | null;
  readonly instagram: string | null;
  readonly facebook: string | null;
  readonly whatsapp: string | null;
}
