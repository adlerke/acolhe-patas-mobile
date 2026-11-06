import type { AbuseReport, UserId } from '../models';
import type { AbuseReportRepository, MediaStorage } from '../repositories';
import type { Clock, IdGenerator } from '../shared/runtime';
import { fail, type Result } from '../shared/result';
import { abuseReportFormSchema, type AbuseReportFormValues } from '../validation/schemas';
import { firstIssueMessage } from './registration';

export interface AbuseReportDeps {
  readonly abuseReports: AbuseReportRepository;
  readonly media: MediaStorage;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

export async function submitAbuseReport(
  deps: AbuseReportDeps,
  values: AbuseReportFormValues,
  authorId: UserId,
): Promise<Result<AbuseReport>> {
  const parsed = abuseReportFormSchema.safeParse(values);
  if (!parsed.success) return fail('validation', firstIssueMessage(parsed.error));

  const id = deps.ids.abuseReportId();
  let photo = parsed.data.photo;
  if (photo) {
    const stored = await deps.media.persistPhoto(photo, { kind: 'abuse_report', id });
    if (!stored.ok) return stored;
    photo = stored.value;
  }

  const description = parsed.data.description.trim();
  return deps.abuseReports.submit(
    authorId,
    {
      location: {
        ...parsed.data.location,
        description: parsed.data.location.description?.trim() || null,
      },
      description,
      photo,
    },
    id,
    deps.clock.now().toISOString(),
  );
}
