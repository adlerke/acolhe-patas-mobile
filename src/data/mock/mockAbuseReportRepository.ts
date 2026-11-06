import { ok, type AbuseReport, type NewAbuseReportInput, type Result, type UserId } from '@/domain';

import type { MockDatabase } from './mockDatabase';
import type { MockRuntime } from './mockRuntime';

export class MockAbuseReportRepository {
  constructor(
    private readonly db: MockDatabase,
    private readonly runtime: MockRuntime,
  ) {}

  submit(authorId: UserId, input: NewAbuseReportInput, id: string, createdAt: string): Promise<Result<AbuseReport>> {
    return this.runtime.write(() =>
      this.db.write<Result<AbuseReport>>((current) => {
        const report: AbuseReport = {
          id,
          authorId,
          location: input.location,
          description: input.description,
          photo: input.photo,
          createdAt,
        };
        const abuseReports = [...(current.abuseReports ?? []), report];
        return {
          next: { ...current, abuseReports },
          result: ok(report),
        };
      }),
    );
  }
}
