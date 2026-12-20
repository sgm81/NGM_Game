import { daysBetween, isDayKey, type DayKey } from './days';
import {
  MAX_DAYS_TARGET,
  MAX_MESSAGE_SPAN_DAYS,
  MAX_STARS_TARGET,
  MAX_TEXT,
  MIN_DAYS_TARGET,
  MIN_STARS_TARGET,
} from './rules';
import type { ChallengeKind } from './types';

export type ErrorCode =
  | 'text-empty'
  | 'text-long'
  | 'target-invalid'
  | 'target-range'
  | 'day-invalid'
  | 'day-past'
  | 'end-required'
  | 'end-before-start'
  | 'span-long';

export type Validation<T, F extends string> = { ok: true; value: T } | { ok: false; errors: Partial<Record<F, ErrorCode>> };

/** Trims and turns line breaks into spaces. */
export const cleanText = (text: string) => text.replace(/\s+/g, ' ').trim();

function checkText(text: string): ErrorCode | null {
  const clean = cleanText(text);
  if (clean.length === 0) return 'text-empty';
  return clean.length > MAX_TEXT ? 'text-long' : null;
}

export interface ChallengeDraft {
  kind: ChallengeKind;
  /** As typed: a number or a string from a field. */
  target: number | string;
  message: string;
  /** Empty or null means no deadline. */
  deadline: string | null;
}
export interface ChallengeValues {
  kind: ChallengeKind;
  target: number;
  message: string;
  deadline: DayKey | null;
}

export const targetRange = (kind: ChallengeKind) =>
  kind === 'days' ? ([MIN_DAYS_TARGET, MAX_DAYS_TARGET] as const) : ([MIN_STARS_TARGET, MAX_STARS_TARGET] as const);

/**
 * `keepDeadline` is the deadline a challenge being edited already has: it is accepted even if it
 * is in the past, so editing the text of an old challenge is never blocked by its own date.
 */
export function validateChallengeDraft(
  draft: ChallengeDraft,
  today: DayKey,
  keepDeadline: DayKey | null = null,
): Validation<ChallengeValues, 'message' | 'target' | 'deadline'> {
  const errors: Partial<Record<'message' | 'target' | 'deadline', ErrorCode>> = {};
  const textError = checkText(draft.message);
  if (textError) errors.message = textError;

  const raw = typeof draft.target === 'string' ? draft.target.trim() : draft.target;
  const target = typeof raw === 'string' ? (/^\d+$/.test(raw) ? Number(raw) : NaN) : raw;
  const [min, max] = targetRange(draft.kind);
  if (!Number.isInteger(target)) errors.target = 'target-invalid';
  else if (target < min || target > max) errors.target = 'target-range';

  const deadline = draft.deadline && draft.deadline.length > 0 ? draft.deadline : null;
  if (deadline !== null) {
    if (!isDayKey(deadline)) errors.deadline = 'day-invalid';
    else if (deadline < today && deadline !== keepDeadline) errors.deadline = 'day-past';
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { kind: draft.kind, target: target as number, message: cleanText(draft.message), deadline } };
}

export interface MessageDraft {
  text: string;
  startDay: string;
  endDay: string | null;
}
export interface MessageValues {
  text: string;
  startDay: DayKey;
  endDay: DayKey;
}

/** `keep` is the window a message being edited already has (see `validateChallengeDraft`). */
export function validateMessageDraft(
  draft: MessageDraft,
  today: DayKey,
  keep: { startDay: DayKey; endDay: DayKey } | null = null,
): Validation<MessageValues, 'text' | 'startDay' | 'endDay'> {
  const errors: Partial<Record<'text' | 'startDay' | 'endDay', ErrorCode>> = {};
  const textError = checkText(draft.text);
  if (textError) errors.text = textError;

  if (!isDayKey(draft.startDay)) errors.startDay = 'day-invalid';
  else if (draft.startDay < today && draft.startDay !== keep?.startDay) errors.startDay = 'day-past';

  if (!draft.endDay) errors.endDay = 'end-required';
  else if (!isDayKey(draft.endDay)) errors.endDay = 'day-invalid';
  else if (draft.endDay < today && draft.endDay !== keep?.endDay) errors.endDay = 'day-past';
  else if (!errors.startDay && draft.endDay < draft.startDay) errors.endDay = 'end-before-start';
  else if (!errors.startDay && daysBetween(draft.startDay, draft.endDay) + 1 > MAX_MESSAGE_SPAN_DAYS) errors.endDay = 'span-long';

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { text: cleanText(draft.text), startDay: draft.startDay, endDay: draft.endDay as DayKey } };
}
