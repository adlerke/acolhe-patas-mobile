import type { GeoLocation } from './location';
import type { PhotoRef } from './photo';
import type { UserId } from './user';

export type AbuseReportId = string;

export interface AbuseReport {
  readonly id: AbuseReportId;
  readonly authorId: UserId;
  readonly location: GeoLocation;
  readonly description: string;
  readonly photo: PhotoRef | null;
  readonly createdAt: string;
}

export interface NewAbuseReportInput {
  readonly location: GeoLocation;
  readonly description: string;
  readonly photo: PhotoRef | null;
}
