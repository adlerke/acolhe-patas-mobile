export type RecognitionRole = 'registered' | 'sighted';

export interface Recognition {
  readonly id: string;
  readonly occurrenceId: string;
  readonly role: RecognitionRole;
  readonly message: string;
  readonly imageUri: string | null;
  readonly photoUri: string | null;
  readonly createdAt: string;
}

export function recognitionRoleLabel(role: RecognitionRole): string {
  return role === 'registered' ? 'Registro inicial' : 'Avistamento';
}
