import {
  DEFAULT_USER_PREFERENCES,
  type AbuseReport,
  type GeoLocation,
  type Occurrence,
  type OperationalUpdate,
  type PhotoRef,
  type Sighting,
  type User,
  type UserId,
  type UserPreferences,
} from '@/domain';

/**
 * Conjunto de DEMONSTRAÇÃO. Pessoas, organizações, animais e locais são fictícios.
 * As datas são calculadas relativamente ao momento da primeira execução para
 * manter a demonstração coerente; elas não representam eventos reais.
 */

export const MOCK_SCHEMA_VERSION = 2;

export interface MockSnapshot {
  readonly version: number;
  readonly seededAt: string;
  readonly users: User[];
  readonly preferences: Record<UserId, UserPreferences>;
  readonly occurrences: Occurrence[];
  readonly sightings: Sighting[];
  readonly operationalUpdates: OperationalUpdate[];
  readonly abuseReports?: AbuseReport[];
}

export const DEMO_USER_EMAIL = 'ana.demo@exemplo.com';
export const DEMO_USER_NAME = 'Ana (demonstração)';

/** Ponto de referência dos dados de demonstração (região da Aclimação, São Paulo). */
export const DEMO_REFERENCE_POINT = { latitude: -23.5717, longitude: -46.6297 } as const;

const DEMO_USER_ID = 'usr_demo_ana';
const OTHER_CITIZEN_A = 'usr_demo_bruno';
const OTHER_CITIZEN_B = 'usr_demo_carla';
const OTHER_CITIZEN_C = 'usr_demo_davi';

function photo(key: string): PhotoRef {
  return { uri: `demo-asset://${key}`, width: 1024, height: 768 };
}

/** Desloca o ponto de referência em metros (aproximação suficiente para a demo). */
function near(northMeters: number, eastMeters: number, description: string | null): GeoLocation {
  const latitude = DEMO_REFERENCE_POINT.latitude + northMeters / 111_320;
  const longitude =
    DEMO_REFERENCE_POINT.longitude +
    eastMeters / (111_320 * Math.cos((DEMO_REFERENCE_POINT.latitude * Math.PI) / 180));
  return {
    coordinates: { latitude: Number(latitude.toFixed(6)), longitude: Number(longitude.toFixed(6)) },
    description,
    accuracyMeters: 15,
    source: 'device',
  };
}

export function createSeed(now: Date): MockSnapshot {
  const at = (daysAgo: number, hoursAgo = 0) =>
    new Date(now.getTime() - daysAgo * 86_400_000 - hoursAgo * 3_600_000).toISOString();

  const users: User[] = [
    {
      id: DEMO_USER_ID,
      displayName: DEMO_USER_NAME,
      email: DEMO_USER_EMAIL,
      phone: '+5511987654321',
      photoUri: null,
      city: null,
      createdAt: at(30),
    },
    {
      id: OTHER_CITIZEN_A,
      displayName: 'Bruno (demonstração)',
      email: null,
      phone: null,
      photoUri: null,
      city: null,
      createdAt: at(40),
    },
    {
      id: OTHER_CITIZEN_B,
      displayName: 'Carla (demonstração)',
      email: null,
      phone: null,
      photoUri: null,
      city: null,
      createdAt: at(45),
    },
    {
      id: OTHER_CITIZEN_C,
      displayName: 'Davi (demonstração)',
      email: null,
      phone: null,
      photoUri: null,
      city: null,
      createdAt: at(50),
    },
  ];

  const base = {
    observedConditionNote: null,
    isDemo: true,
  } as const;

  const caramelDogLocation = near(0, 0, 'Calçada em frente à entrada de um parque (referência fictícia)');
  const caramelDogSeenAgain = near(320, 180, 'Perto de um ponto de ônibus (referência fictícia)');

  const occurrences: Occurrence[] = [
    {
      ...base,
      id: 'AP-DEM001',
      species: 'dog',
      photo: photo('dog-caramelo'),
      traits: {
        colors: ['caramel'],
        size: 'medium',
        coat: 'short',
        ageGroup: 'adult',
        hasCollar: true,
        distinctiveMarks: 'Coleira vermelha gasta',
      },
      description: 'Cachorro dócil, aproxima-se das pessoas, parece procurar comida.',
      location: caramelDogLocation,
      lastKnownLocation: caramelDogSeenAgain,
      observedCondition: 'needs_help',
      observedConditionNote: 'Parece magro e com sede.',
      authorId: DEMO_USER_ID,
      createdAt: at(10),
      lastSightedAt: at(2),
      operationalStatus: 'in_analysis',
      updatedAt: at(2),
    },
    {
      ...base,
      id: 'AP-DEM002',
      species: 'cat',
      photo: photo('cat-frajola'),
      traits: {
        colors: ['black', 'white'],
        size: null,
        coat: 'short',
        ageGroup: 'adult',
        hasCollar: false,
        distinctiveMarks: null,
      },
      description: 'Gato preto e branco que costuma ficar sobre o muro baixo.',
      location: near(-210, 120, 'Muro baixo de uma vila residencial (referência fictícia)'),
      lastKnownLocation: near(-210, 120, 'Muro baixo de uma vila residencial (referência fictícia)'),
      observedCondition: 'apparently_well',
      authorId: OTHER_CITIZEN_A,
      createdAt: at(8),
      lastSightedAt: at(3),
      operationalStatus: 'registered',
      updatedAt: at(3),
    },
    {
      ...base,
      id: 'AP-DEM003',
      species: 'dog',
      photo: photo('dog-preto'),
      traits: {
        colors: ['black'],
        size: 'large',
        coat: 'long',
        ageGroup: 'adult',
        hasCollar: false,
        distinctiveMarks: null,
      },
      description: 'Cachorro grande, deitado próximo ao ponto de ônibus.',
      location: near(1_200, -900, 'Ponto de ônibus de uma avenida (referência fictícia)'),
      lastKnownLocation: near(1_200, -900, 'Ponto de ônibus de uma avenida (referência fictícia)'),
      observedCondition: 'injured_or_at_risk',
      observedConditionNote: 'Mancava da pata traseira.',
      authorId: OTHER_CITIZEN_B,
      createdAt: at(6),
      lastSightedAt: at(6),
      operationalStatus: 'in_care',
      updatedAt: at(1),
    },
    {
      ...base,
      id: 'AP-DEM004',
      species: 'cat',
      photo: photo('cat-laranja'),
      traits: {
        colors: ['orange'],
        size: null,
        coat: 'short',
        ageGroup: 'young',
        hasCollar: false,
        distinctiveMarks: 'Filhote, listras bem marcadas',
      },
      description: null,
      // Registro sem coordenadas: apenas referência textual.
      location: {
        coordinates: null,
        description: 'Em frente a uma floricultura, no centro do bairro (referência fictícia)',
        accuracyMeters: null,
        source: 'manual',
      },
      lastKnownLocation: {
        coordinates: null,
        description: 'Em frente a uma floricultura, no centro do bairro (referência fictícia)',
        accuracyMeters: null,
        source: 'manual',
      },
      observedCondition: 'needs_help',
      authorId: DEMO_USER_ID,
      createdAt: at(4),
      lastSightedAt: at(4),
      operationalStatus: 'registered',
      updatedAt: at(4),
    },
    {
      ...base,
      id: 'AP-DEM005',
      species: 'dog',
      photo: null,
      traits: {
        colors: ['brown'],
        size: 'small',
        coat: 'short',
        ageGroup: 'senior',
        hasCollar: false,
        distinctiveMarks: 'Focinho grisalho',
      },
      description: 'Cachorro pequeno e idoso, assustado.',
      location: near(-650, -480, 'Esquina de uma praça (referência fictícia)'),
      lastKnownLocation: near(-650, -480, 'Esquina de uma praça (referência fictícia)'),
      observedCondition: 'unknown',
      authorId: OTHER_CITIZEN_C,
      createdAt: at(20),
      lastSightedAt: at(15),
      operationalStatus: 'closed',
      updatedAt: at(12),
    },
    {
      ...base,
      id: 'AP-DEM006',
      species: 'dog',
      photo: null,
      traits: {
        colors: ['caramel', 'white'],
        size: 'medium',
        coat: 'short',
        ageGroup: 'adult',
        hasCollar: false,
        distinctiveMarks: 'Mancha branca no peito',
      },
      description: 'Visto andando sozinho perto de uma feira.',
      location: near(-1_500, 1_300, 'Rua de feira livre (referência fictícia)'),
      lastKnownLocation: near(-1_500, 1_300, 'Rua de feira livre (referência fictícia)'),
      observedCondition: 'apparently_well',
      authorId: OTHER_CITIZEN_A,
      createdAt: at(5),
      lastSightedAt: at(5),
      operationalStatus: 'registered',
      updatedAt: at(5),
    },
    {
      ...base,
      id: 'AP-DEM007',
      species: 'cat',
      photo: null,
      traits: {
        colors: ['gray'],
        size: null,
        coat: 'long',
        ageGroup: 'adult',
        hasCollar: false,
        distinctiveMarks: null,
      },
      description: 'Gato cinza de pelo longo em um estacionamento.',
      // ~360 km do ponto de referência: nunca deve aparecer como correspondência próxima.
      location: {
        coordinates: { latitude: -22.9068, longitude: -43.1729 },
        description: 'Estacionamento (referência fictícia em outra cidade)',
        accuracyMeters: 20,
        source: 'device',
      },
      lastKnownLocation: {
        coordinates: { latitude: -22.9068, longitude: -43.1729 },
        description: 'Estacionamento (referência fictícia em outra cidade)',
        accuracyMeters: 20,
        source: 'device',
      },
      observedCondition: 'apparently_well',
      authorId: OTHER_CITIZEN_B,
      createdAt: at(3),
      lastSightedAt: at(3),
      operationalStatus: 'registered',
      updatedAt: at(3),
    },
  ];

  const initial = (o: Occurrence): Sighting => ({
    id: `sgt_init_${o.id}`,
    occurrenceId: o.id,
    authorId: o.authorId,
    type: 'initial_report',
    observedAt: o.createdAt,
    location: o.location,
    description: o.description,
    photo: o.photo,
    createdAt: o.createdAt,
  });

  const sightings: Sighting[] = [
    ...occurrences.map(initial),
    {
      id: 'sgt_dem001_a',
      occurrenceId: 'AP-DEM001',
      authorId: OTHER_CITIZEN_A,
      type: 'still_present',
      observedAt: at(6),
      location: caramelDogLocation,
      description: 'Continua no mesmo lugar, alguém deixou água.',
      photo: null,
      createdAt: at(6),
    },
    {
      id: 'sgt_dem001_b',
      occurrenceId: 'AP-DEM001',
      authorId: OTHER_CITIZEN_B,
      type: 'seen_again',
      observedAt: at(2),
      location: caramelDogSeenAgain,
      description: 'Visto a algumas quadras do local original.',
      photo: null,
      createdAt: at(2),
    },
    {
      id: 'sgt_dem002_a',
      occurrenceId: 'AP-DEM002',
      authorId: DEMO_USER_ID,
      type: 'still_present',
      observedAt: at(3),
      location: near(-210, 120, null),
      description: 'Ainda no muro, aparentemente tranquilo.',
      photo: null,
      createdAt: at(3),
    },
    {
      id: 'sgt_dem003_a',
      occurrenceId: 'AP-DEM003',
      authorId: OTHER_CITIZEN_C,
      type: 'not_found',
      observedAt: at(1, 3),
      location: null,
      description: 'Passei pelo ponto de ônibus e não o encontrei.',
      photo: null,
      createdAt: at(1, 3),
    },
    {
      id: 'sgt_dem005_a',
      occurrenceId: 'AP-DEM005',
      authorId: DEMO_USER_ID,
      type: 'seen_again',
      observedAt: at(15),
      location: near(-640, -470, null),
      description: null,
      photo: null,
      createdAt: at(15),
    },
  ];

  const operationalUpdates: OperationalUpdate[] = [
    {
      id: 'op_dem001_a',
      occurrenceId: 'AP-DEM001',
      status: 'in_analysis',
      note: 'Atendimento assumido. Caso em análise.',
      actorRole: 'organization',
      actorName: 'ONG Acolhe Estância',
      organizationId: 'org_acolhe_estancia',
      createdAt: at(5),
    },
    {
      id: 'op_dem003_a',
      occurrenceId: 'AP-DEM003',
      status: 'in_analysis',
      note: 'Atendimento assumido. Caso em análise.',
      actorRole: 'organization',
      actorName: 'ONG Acolhe Estância',
      organizationId: 'org_acolhe_estancia',
      createdAt: at(5),
    },
    {
      id: 'op_dem003_b',
      occurrenceId: 'AP-DEM003',
      status: 'in_triage',
      note: 'Caso em triagem.',
      actorRole: 'organization',
      actorName: 'ONG Acolhe Estância',
      organizationId: null,
      createdAt: at(1),
    },
    {
      id: 'op_dem005_a',
      occurrenceId: 'AP-DEM005',
      status: 'closed',
      note: 'Ocorrência encerrada pela equipe responsável.',
      actorRole: 'authorized_protector',
      actorName: 'Protetor autorizado (perfil fictício)',
      organizationId: null,
      createdAt: at(12),
    },
  ];

  return {
    version: MOCK_SCHEMA_VERSION,
    seededAt: now.toISOString(),
    users,
    preferences: { [DEMO_USER_ID]: DEFAULT_USER_PREFERENCES },
    occurrences,
    sightings,
    operationalUpdates,
    abuseReports: [],
  };
}
