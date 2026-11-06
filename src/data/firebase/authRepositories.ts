import {
  DEFAULT_USER_PREFERENCES,
  fail,
  ok,
  type AuthRepository,
  type EmailAuthState,
  type ProfileRepository,
  type ProfileUpdate,
  type RegistrationInput,
  type Result,
  type HomeCity,
  type Session,
  type User,
  type UserId,
  type UserPreferences,
} from '@/domain';

import { preferencesFrom, userFrom } from './documents';
import {
  authErrorMessage,
  createEmailAccount,
  firebaseAuth,
  fromFirebaseError,
  mergeDocument,
  readDocument,
  sendPasswordReset as sendFirebasePasswordReset,
  signInWithEmail as firebaseSignInWithEmail,
  deleteFirebaseAccount,
  signOutFirebase,
  updateAuthProfile,
  uploadImage,
} from './native';

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function firebaseErrorCode(error: unknown): string {
  return typeof error === 'object' && error !== null && 'code' in error
    ? String((error as { code: unknown }).code)
    : '';
}

async function readNamedUser(uid: string): Promise<User | null> {
  const row = await readDocument('users', uid);
  if (!row) return null;
  const user = userFrom(row.id, row.data);
  return user.displayName.trim().length > 0 ? user : null;
}

export class FirebaseAuthRepository implements AuthRepository {
  async getCurrentSession(): Promise<Result<Session | null>> {
    try {
      const uid = firebaseAuth().currentUser?.uid;
      if (!uid) return ok(null);
      const user = await readNamedUser(uid);
      if (!user) return ok(null);
      return ok({ user, kind: 'email', startedAt: user.createdAt });
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível recuperar sua sessão.');
    }
  }

  async getPendingEmail(): Promise<Result<string | null>> {
    const account = firebaseAuth().currentUser;
    if (!account?.email) return ok(null);
    const session = await this.getCurrentSession();
    if (!session.ok) return session;
    return ok(session.value ? null : account.email);
  }

  async signInWithEmail(email: string, password: string): Promise<Result<EmailAuthState>> {
    try {
      const credential = await firebaseSignInWithEmail(normalizeEmail(email), password);
      const user = await readNamedUser(credential.user.uid);
      if (!user) return ok({ status: 'needs_profile', email: credential.user.email ?? normalizeEmail(email) });
      return ok({ status: 'ready', session: { user, kind: 'email', startedAt: user.createdAt } });
    } catch (cause) {
      return fail('validation', authErrorMessage(cause, 'Não foi possível entrar.'), cause);
    }
  }

  async signUpWithEmail(email: string, password: string): Promise<Result<EmailAuthState>> {
    try {
      const normalized = normalizeEmail(email);
      const credential = await createEmailAccount(normalized, password);
      return ok({ status: 'needs_profile', email: credential.user.email ?? normalized });
    } catch (cause) {
      return fail('validation', authErrorMessage(cause, 'Não foi possível criar a conta.'), cause);
    }
  }

  async completeRegistration(input: RegistrationInput): Promise<Result<Session>> {
    const account = firebaseAuth().currentUser;
    if (!account) return fail('validation', 'Crie sua conta antes de concluir o cadastro.');
    try {
      let photoUri = input.photo?.uri ?? null;
      if (photoUri && !photoUri.startsWith('https://')) {
        photoUri = await uploadImage(`users/${account.uid}/avatar.jpg`, photoUri);
      }
      const existing = await readDocument('users', account.uid);
      const now = new Date().toISOString();
      const createdAt = typeof existing?.data.createdAt === 'string' ? existing.data.createdAt : now;
      const displayName = input.displayName.trim();
      const email = account.email ? normalizeEmail(account.email) : null;
      await mergeDocument('users', account.uid, {
        kind: 'citizen',
        displayName,
        email,
        phone: null,
        photoUri,
        createdAt,
        updatedAt: now,
        preferences: existing?.data.preferences ?? DEFAULT_USER_PREFERENCES,
      });
      await updateAuthProfile(displayName, photoUri);
      const user = userFrom(account.uid, {
        displayName,
        email,
        phone: null,
        photoUri,
        createdAt,
        cityId: existing?.data.cityId,
        cityName: existing?.data.cityName,
        stateCode: existing?.data.stateCode,
      });
      return ok({ user, kind: 'email', startedAt: user.createdAt });
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível concluir seu cadastro.');
    }
  }

  async sendPasswordReset(email: string): Promise<Result<void>> {
    try {
      await sendFirebasePasswordReset(normalizeEmail(email));
      return ok(undefined);
    } catch (cause) {
      if (firebaseErrorCode(cause).includes('user-not-found')) return ok(undefined);
      return fail('unknown', authErrorMessage(cause, 'Não foi possível enviar o e-mail de redefinição.'), cause);
    }
  }

  async signInDemo(): Promise<Result<Session>> {
    return fail('forbidden', 'A entrada de demonstração existe apenas no modo local do aplicativo.');
  }

  async deleteAccount(): Promise<Result<void>> {
    const account = firebaseAuth().currentUser;
    if (!account) return fail('validation', 'Entre de novo para excluir a conta.');
    try {
      const now = new Date().toISOString();
      await mergeDocument('users', account.uid, {
        displayName: 'Conta removida',
        email: null,
        phone: null,
        photoUri: null,
        cityId: null,
        cityName: null,
        stateCode: null,
        deletedAt: now,
        updatedAt: now,
      });
      await deleteFirebaseAccount();
      return ok(undefined);
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível excluir a conta. Entre de novo e tente outra vez.');
    }
  }

  async signOut(): Promise<Result<void>> {
    try {
      await signOutFirebase();
      return ok(undefined);
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível encerrar a sessão.');
    }
  }
}

export class FirebaseProfileRepository implements ProfileRepository {
  async getProfile(userId: UserId): Promise<Result<User>> {
    try {
      const row = await readDocument('users', userId);
      if (!row) return fail('not_found', 'Perfil não encontrado.');
      return ok(userFrom(row.id, row.data));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar o perfil.');
    }
  }

  async updateProfile(userId: UserId, update: ProfileUpdate): Promise<Result<User>> {
    try {
      const displayName = update.displayName.trim();
      await mergeDocument('users', userId, { displayName, updatedAt: new Date().toISOString() });
      if (firebaseAuth().currentUser?.uid === userId) await updateAuthProfile(displayName, firebaseAuth().currentUser?.photoURL ?? null);
      const row = await readDocument('users', userId);
      return ok(userFrom(userId, row?.data ?? { displayName }));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível salvar o perfil.');
    }
  }

  async updateCity(userId: UserId, city: HomeCity): Promise<Result<User>> {
    try {
      await mergeDocument('users', userId, {
        cityId: city.id,
        cityName: city.name,
        stateCode: city.stateCode,
        updatedAt: new Date().toISOString(),
      });
      const row = await readDocument('users', userId);
      return ok(userFrom(userId, row?.data ?? { cityId: city.id, cityName: city.name, stateCode: city.stateCode }));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível salvar sua cidade.');
    }
  }

  async getPreferences(userId: UserId): Promise<Result<UserPreferences>> {
    try {
      const row = await readDocument('users', userId);
      return ok(preferencesFrom(row?.data.preferences));
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar as preferências.');
    }
  }

  async updatePreferences(userId: UserId, update: Partial<UserPreferences>): Promise<Result<UserPreferences>> {
    try {
      const row = await readDocument('users', userId);
      const next = { ...preferencesFrom(row?.data.preferences), ...update };
      await mergeDocument('users', userId, { preferences: next, updatedAt: new Date().toISOString() });
      return ok(next);
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível salvar as preferências.');
    }
  }

  async recordLegalAcceptance(userId: UserId, version: string, acceptedAt: string): Promise<Result<void>> {
    try {
      await mergeDocument('users', userId, {
        legalDocumentVersion: version,
        legalAcceptedAt: acceptedAt,
        updatedAt: acceptedAt,
      });
      return ok(undefined);
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível registrar o aceite dos termos.');
    }
  }
}
