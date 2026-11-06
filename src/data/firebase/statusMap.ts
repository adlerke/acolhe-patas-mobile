import type { ObservedCondition, OperationalStatus } from '@/domain';

const TO_MOBILE_STATUS: Record<string, OperationalStatus> = {
  registered: 'registered',
  waiting_triage: 'registered',
  waiting_care: 'registered',
  in_analysis: 'in_analysis',
  under_review: 'in_analysis',
  in_triage: 'in_triage',
  in_care: 'in_care',
  referred: 'in_care',
  follow_up: 'in_care',
  closed: 'closed',
  archived: 'closed',
  completed: 'closed',
  cancelled: 'cancelled',
  rescued: 'rescued',
};

const TO_WEB_CONDITION: Record<ObservedCondition, string> = {
  apparently_well: 'appears_ok',
  needs_help: 'needs_help',
  injured_or_at_risk: 'injured_or_risk',
  unknown: 'unknown',
};

const TO_MOBILE_CONDITION: Record<string, ObservedCondition> = {
  appears_ok: 'apparently_well',
  apparently_well: 'apparently_well',
  needs_help: 'needs_help',
  injured_or_risk: 'injured_or_at_risk',
  injured_or_at_risk: 'injured_or_at_risk',
  unknown: 'unknown',
};

export function toMobileStatus(value: unknown): OperationalStatus {
  return TO_MOBILE_STATUS[String(value)] ?? 'registered';
}

export function toWebCondition(value: ObservedCondition): string {
  return TO_WEB_CONDITION[value];
}

export function toMobileCondition(value: unknown): ObservedCondition {
  return TO_MOBILE_CONDITION[String(value)] ?? 'unknown';
}
