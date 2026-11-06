import { ok, type Recognition, type Result } from '@/domain';

import { fromFirebaseError, queryEquals } from './native';

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function recognitionFrom(id: string, data: Record<string, unknown>): Recognition | null {
  const occurrenceId = text(data.occurrenceId);
  const message = text(data.message);
  const createdAt = text(data.createdAt);
  if (!occurrenceId || !message || !createdAt) return null;
  const role = data.role === 'sighted' ? 'sighted' : 'registered';
  return {
    id,
    occurrenceId,
    role,
    message,
    imageUri: text(data.imageUri),
    photoUri: text(data.photoUri),
    createdAt,
  };
}

export class FirebaseRecognitionRepository {
  async listMine(userId: string): Promise<Result<Recognition[]>> {
    try {
      const rows = await queryEquals('recognitions', 'userId', userId);
      const items = rows
        .map((row) => recognitionFrom(row.id, row.data))
        .filter((item): item is Recognition => item !== null)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return ok(items);
    } catch (cause) {
      return fromFirebaseError(cause, 'Não foi possível carregar as patas acolhidas.');
    }
  }
}
