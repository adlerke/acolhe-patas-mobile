import type {
  AbuseReport,
  AdoptionProfile,
  NewAbuseReportInput,
  Campaign,
  CampaignId,
  Coordinates,
  Occurrence,
  OccurrenceId,
  OperationalStatus,
  OperationalUpdate,
  PhotoRef,
  PublicOrganization,
  Session,
  HomeCity,
  Sighting,
  Species,
  User,
  UserId,
  UserPreferences,
} from '../models';
import type { Result } from '../shared/result';

/**
 * Contratos de acesso a dados. As telas e os casos de uso dependem apenas destas
 * interfaces; implementações mock (atual) ou Firebase (futuro) são escolhidas em
 * `src/infrastructure/services/createServices.ts`.
 */

export interface DemoSignInInput {
  readonly displayName: string;
  readonly email: string | null;
}

export interface RegistrationInput {
  readonly displayName: string;
  readonly photo: PhotoRef | null;
}

/** Conta autenticada com perfil pronto, ou ainda sem nome. */
export type EmailAuthState =
  | { readonly status: 'ready'; readonly session: Session }
  | { readonly status: 'needs_profile'; readonly email: string };

export interface AuthRepository {
  getCurrentSession(): Promise<Result<Session | null>>;
  /** E-mail autenticado aguardando nome e foto. Null quando não há cadastro pendente. */
  getPendingEmail(): Promise<Result<string | null>>;
  signInWithEmail(email: string, password: string): Promise<Result<EmailAuthState>>;
  signUpWithEmail(email: string, password: string): Promise<Result<EmailAuthState>>;
  completeRegistration(input: RegistrationInput): Promise<Result<Session>>;
  sendPasswordReset(email: string): Promise<Result<void>>;
  /** Entrada demonstrativa com dados já preenchidos (perfil Ana). */
  signInDemo(input: DemoSignInInput): Promise<Result<Session>>;
  signOut(): Promise<Result<void>>;
  deleteAccount(): Promise<Result<void>>;
}

export interface ProfileUpdate {
  readonly displayName: string;
}

export interface ProfileRepository {
  getProfile(userId: UserId): Promise<Result<User>>;
  updateProfile(userId: UserId, update: ProfileUpdate): Promise<Result<User>>;
  updateCity(userId: UserId, city: HomeCity): Promise<Result<User>>;
  recordLegalAcceptance(userId: UserId, version: string, acceptedAt: string): Promise<Result<void>>;
  getPreferences(userId: UserId): Promise<Result<UserPreferences>>;
  updatePreferences(userId: UserId, update: Partial<UserPreferences>): Promise<Result<UserPreferences>>;
}

export interface MatchCandidateQuery {
  readonly species: Species;
  readonly excludeStatuses: readonly OperationalStatus[];
  readonly coordinates: Coordinates | null;
}

export interface OccurrenceRepository {
  getById(id: OccurrenceId): Promise<Result<Occurrence>>;
  listByIds(ids: readonly OccurrenceId[]): Promise<Result<Occurrence[]>>;
  listByAuthor(userId: UserId): Promise<Result<Occurrence[]>>;
  /**
   * Candidatos para a verificação de duplicidade no final do cadastro.
   * A classificação é feita pela regra de domínio `rankPossibleMatches`.
   */
  listMatchCandidates(query: MatchCandidateQuery): Promise<Result<Occurrence[]>>;
  /** Grava a ocorrência e o evento inicial de forma atômica. */
  createWithInitialSighting(occurrence: Occurrence, initialSighting: Sighting): Promise<Result<Occurrence>>;
}

export interface SightingRepository {
  listByOccurrence(occurrenceId: OccurrenceId, cityId?: string | null): Promise<Result<Sighting[]>>;
  listByAuthor(userId: UserId): Promise<Result<Sighting[]>>;
  listByOccurrences(occurrenceIds: readonly OccurrenceId[], cityId?: string | null): Promise<Result<Sighting[]>>;
  /**
   * Acrescenta um novo evento. Nunca altera eventos anteriores nem o estado
   * operacional; apenas atualiza `lastSightedAt`/`updatedAt` da ocorrência.
   */
  add(sighting: Sighting): Promise<Result<Sighting>>;
}

/** Somente leitura no app mobile: a escrita pertence ao dashboard operacional. */
export interface OperationalUpdateRepository {
  listByOccurrence(occurrenceId: OccurrenceId, cityId?: string | null): Promise<Result<OperationalUpdate[]>>;
  listByOccurrences(occurrenceIds: readonly OccurrenceId[], cityId?: string | null): Promise<Result<OperationalUpdate[]>>;
}

export type MediaOwner = { readonly kind: 'occurrence' | 'sighting' | 'abuse_report'; readonly id: string };

/** Campanhas institucionais (vacinação, castração, ações gerais). Leitura via API no futuro. */
export interface CampaignRepository {
  listActive(now: Date, cityId: string | null): Promise<Result<Campaign[]>>;
  getById(id: CampaignId, now: Date): Promise<Result<Campaign>>;
}

/** Animais liberados para adoção. Somente leitura no app; a organização publica pelo painel. */
export interface AdoptionRepository {
  /** Perfis disponíveis na cidade, do mais recente para o mais antigo. */
  listAvailable(cityId: string): Promise<Result<AdoptionProfile[]>>;
  /** Devolve `not_found` quando o perfil não existe ou não está mais disponível. */
  getById(id: string): Promise<Result<AdoptionProfile>>;
}

export interface OrganizationDirectory {
  listByCity(cityId: string): Promise<Result<PublicOrganization[]>>;
  listAll(): Promise<Result<PublicOrganization[]>>;
  getById(id: string): Promise<Result<PublicOrganization>>;
}

export interface AbuseReportRepository {
  submit(authorId: UserId, input: NewAbuseReportInput, id: string, createdAt: string): Promise<Result<AbuseReport>>;
}

export interface MediaStorage {
  /** Persiste a foto local e devolve a referência definitiva (ex.: URL do Storage). */
  persistPhoto(photo: PhotoRef, owner: MediaOwner): Promise<Result<PhotoRef>>;
}
