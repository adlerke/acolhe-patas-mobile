/** Fonte de tempo injetável — permite testes determinísticos. */
export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  occurrenceId(): string;
  sightingId(): string;
  userId(): string;
  abuseReportId(): string;
}

export const systemClock: Clock = {
  now: () => new Date(),
};
