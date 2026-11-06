export type UserId = string;

/** Município salvo no perfil, no mesmo formato do `cityId` da organização (`estancia-se`). */
export interface HomeCity {
  readonly id: string;
  readonly name: string;
  readonly stateCode: string;
}

export interface User {
  readonly id: UserId;
  readonly displayName: string;
  readonly email: string | null;
  /** Contato opcional. O login é por e-mail; contas antigas de SMS ainda podem ter número. */
  readonly phone: string | null;
  /** URI local ou remota da foto de perfil. */
  readonly photoUri: string | null;
  /** Cidade usada para listar organizações. Null até a pessoa autorizar a localização. */
  readonly city: HomeCity | null;
  /** ISO 8601 (UTC). */
  readonly createdAt: string;
}

export interface UserPreferences {
  /** Ao abrir a etapa de localização, já solicitar a posição atual. */
  readonly autoRequestLocation: boolean;
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  autoRequestLocation: false,
};

export interface Session {
  readonly user: User;
  readonly kind: 'demo' | 'email';
  readonly startedAt: string;
}
