import { z } from 'zod';

import {
  AGE_GROUPS,
  ANIMAL_COLORS,
  ANIMAL_SIZES,
  CITIZEN_SIGHTING_TYPES,
  COAT_LENGTHS,
  OBSERVED_CONDITIONS,
  SPECIES,
} from '../models';

export const LIMITS = {
  description: 500,
  distinctiveMarks: 140,
  conditionNote: 500,
  sightingDescription: 500,
  locationDescription: 200,
  maxColors: 4,
  displayName: 60,
} as const;

export const photoSchema = z.object({
  uri: z.string().min(1),
  width: z.number().positive().nullable(),
  height: z.number().positive().nullable(),
});

export const coordinatesSchema = z.object({
  latitude: z.number().min(-90, { error: 'Latitude deve estar entre -90 e 90.' }).max(90, {
    error: 'Latitude deve estar entre -90 e 90.',
  }),
  longitude: z.number().min(-180, { error: 'Longitude deve estar entre -180 e 180.' }).max(180, {
    error: 'Longitude deve estar entre -180 e 180.',
  }),
});

export const geoLocationSchema = z
  .object({
    coordinates: coordinatesSchema.nullable(),
    description: z
      .string()
      .max(LIMITS.locationDescription, { error: `Use até ${LIMITS.locationDescription} caracteres.` })
      .nullable(),
    accuracyMeters: z.number().nonnegative().nullable(),
    source: z.enum(['device', 'address', 'manual']),
  })
  .refine((loc) => loc.coordinates !== null || (loc.description?.trim().length ?? 0) >= 3, {
    error: 'Informe a localização atual ou descreva uma referência do local.',
  });

function isPresent<T>(value: T | null): boolean {
  return value !== null;
}

/** Formulário completo do cadastro em etapas. Os campos são preservados entre etapas. */
export const registrationSchema = z.object({
  photo: photoSchema.nullable(),
  species: z.enum(SPECIES).nullable().refine(isPresent, { error: 'Selecione a espécie do animal.' }),
  colors: z
    .array(z.enum(ANIMAL_COLORS))
    .min(1, { error: 'Selecione ao menos uma cor predominante.' })
    .max(LIMITS.maxColors, { error: `Selecione até ${LIMITS.maxColors} cores.` }),
  size: z.enum(ANIMAL_SIZES).nullable(),
  coat: z.enum(COAT_LENGTHS),
  ageGroup: z.enum(AGE_GROUPS),
  hasCollar: z.boolean(),
  distinctiveMarks: z
    .string()
    .max(LIMITS.distinctiveMarks, { error: `Use até ${LIMITS.distinctiveMarks} caracteres.` }),
  description: z.string().max(LIMITS.description, { error: `Use até ${LIMITS.description} caracteres.` }),
  location: geoLocationSchema
    .nullable()
    .refine(isPresent, { error: 'Informe onde o animal foi encontrado.' }),
  condition: z
    .enum(OBSERVED_CONDITIONS)
    .nullable()
    .refine(isPresent, { error: 'Selecione a condição que você observou.' }),
  conditionNote: z.string().max(LIMITS.conditionNote, { error: `Use até ${LIMITS.conditionNote} caracteres.` }),
});

export type RegistrationFormValues = z.infer<typeof registrationSchema>;
export type RegistrationField = keyof RegistrationFormValues;

export const REGISTRATION_STEP_FIELDS = {
  identification: [
    'photo',
    'species',
    'colors',
    'size',
    'coat',
    'ageGroup',
    'hasCollar',
    'distinctiveMarks',
    'description',
  ],
  location: ['location'],
  condition: ['condition', 'conditionNote'],
} as const satisfies Record<string, readonly RegistrationField[]>;

export const EMPTY_REGISTRATION: RegistrationFormValues = {
  photo: null,
  species: null,
  colors: [],
  size: null,
  coat: 'unknown',
  ageGroup: 'unknown',
  hasCollar: false,
  distinctiveMarks: '',
  description: '',
  location: null,
  condition: null,
  conditionNote: '',
};

export const sightingFormSchema = z
  .object({
    type: z
      .enum(CITIZEN_SIGHTING_TYPES)
      .nullable()
      .refine(isPresent, { error: 'Escolha o que você observou.' }),
    description: z
      .string()
      .max(LIMITS.sightingDescription, { error: `Use até ${LIMITS.sightingDescription} caracteres.` }),
    location: geoLocationSchema.nullable(),
    photo: photoSchema.nullable(),
  })
  .superRefine((value, ctx) => {
    if (value.type === 'seen_again' && value.location === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['location'],
        message: 'Informe onde você viu o animal desta vez.',
      });
    }
  });

export type SightingFormValues = z.infer<typeof sightingFormSchema>;

export const EMPTY_SIGHTING_FORM: SightingFormValues = {
  type: null,
  description: '',
  location: null,
  photo: null,
};

export const demoSignInSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, { error: 'Informe como você gostaria de ser chamado.' })
    .max(LIMITS.displayName, { error: `Use até ${LIMITS.displayName} caracteres.` }),
  email: z.union([z.literal(''), z.email({ error: 'Informe um e-mail válido ou deixe em branco.' })]),
});

export type DemoSignInValues = z.infer<typeof demoSignInSchema>;

export const emailPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { error: 'Informe seu e-mail.' })
    .pipe(z.email({ error: 'Informe um e-mail válido.' })),
  password: z.string().min(6, { error: 'A senha precisa ter pelo menos 6 caracteres.' }),
});

export type EmailPasswordValues = z.infer<typeof emailPasswordSchema>;

export const passwordResetSchema = z.object({
  email: emailPasswordSchema.shape.email,
});

export type PasswordResetValues = z.infer<typeof passwordResetSchema>;

export const profileSetupSchema = z.object({
  displayName: demoSignInSchema.shape.displayName,
});

export type ProfileSetupValues = z.infer<typeof profileSetupSchema>;

export const profileSchema = z.object({
  displayName: demoSignInSchema.shape.displayName,
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export const ABUSE_REPORT_LIMITS = {
  description: 800,
} as const;

export const abuseReportFormSchema = z.object({
  location: geoLocationSchema,
  description: z
    .string()
    .trim()
    .min(10, { error: 'Descreva a situação com pelo menos 10 caracteres.' })
    .max(ABUSE_REPORT_LIMITS.description, { error: `Use até ${ABUSE_REPORT_LIMITS.description} caracteres.` }),
  photo: photoSchema.nullable(),
});

export type AbuseReportFormValues = z.infer<typeof abuseReportFormSchema>;

export const EMPTY_ABUSE_REPORT_FORM: AbuseReportFormValues = {
  location: {
    coordinates: null,
    description: null,
    accuracyMeters: null,
    source: 'manual',
  },
  description: '',
  photo: null,
};
