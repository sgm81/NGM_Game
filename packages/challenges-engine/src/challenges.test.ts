import { describe, expect, it } from 'vitest';
import {
  activeChallenge,
  addDays,
  challengeState,
  currentMessage,
  daysBetween,
  messageStatus,
  pendingCelebrations,
  sortChallenges,
  sortMessages,
  validateChallengeDraft,
  validateMessageDraft,
  type Challenge,
  type Message,
  type ProgressInput,
} from './index';

const challenge = (patch: Partial<Challenge> = {}): Challenge => ({
  id: 'c1', learnerId: 'local', kind: 'days', target: 3, message: '¡Tres días!', startDay: '2026-03-02',
  deadline: null, createdAt: '2026-03-02T09:00:00.000Z', updatedAt: '2026-03-02T09:00:00.000Z', cancelledAt: null, celebratedAt: null, ...patch,
});
const message = (patch: Partial<Message> = {}): Message => ({
  id: 'm1', learnerId: 'local', text: '¡Qué bien bailas!', startDay: '2026-03-03', endDay: '2026-03-05',
  createdAt: '2026-03-01T09:00:00.000Z', updatedAt: '2026-03-01T09:00:00.000Z', cancelledAt: null, ...patch,
});
const input = (days: string[] = [], stars: Record<string, number> = {}): ProgressInput => ({
  practiceDays: new Set(days),
  starsByDay: new Map(Object.entries(stars)),
});

describe('days', () => {
  it('adds days with date components across the spring change (no skipped or repeated day)', () => {
    expect(addDays('2026-03-28', 1)).toBe('2026-03-29');
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
    expect(daysBetween('2026-03-28', '2026-03-31')).toBe(3);
  });
});

describe('challenge progress by days (RF13)', () => {
  it('a day counts once however many activities were completed in it', () => {
    // The set is the calendar's «Hecho» days: two sessions on Monday are the same element.
    const s = challengeState(challenge(), input(['2026-03-02']), '2026-03-02');
    expect(s).toMatchObject({ status: 'active', progress: 1, target: 3 });
  });

  it('three different days reach the target on the third', () => {
    const s = challengeState(challenge(), input(['2026-03-02', '2026-03-03', '2026-03-04']), '2026-03-04');
    expect(s).toMatchObject({ status: 'completed', progress: 3, completedDay: '2026-03-04' });
  });

  it('days before the creation day or after the deadline do not count', () => {
    const c = challenge({ deadline: '2026-03-03' });
    const s = challengeState(c, input(['2026-03-01', '2026-03-02', '2026-03-04']), '2026-03-05');
    expect(s.progress).toBe(1);
    expect(s.status).toBe('expired');
  });

  it('the creation day and the deadline day both count', () => {
    const c = challenge({ target: 2, deadline: '2026-03-03' });
    expect(challengeState(c, input(['2026-03-02', '2026-03-03']), '2026-03-03').status).toBe('completed');
  });

  it('a future day in the data does not count yet', () => {
    expect(challengeState(challenge(), input(['2026-03-09']), '2026-03-03').progress).toBe(0);
  });

  it('is expired only after the deadline day, and stays completed once reached', () => {
    const c = challenge({ deadline: '2026-03-06' });
    const done = input(['2026-03-02', '2026-03-03', '2026-03-06']);
    expect(challengeState(c, input(['2026-03-02', '2026-03-03']), '2026-03-06').status).toBe('active');
    expect(challengeState(c, input(['2026-03-02', '2026-03-03']), '2026-03-07').status).toBe('expired');
    expect(challengeState(c, done, '2026-03-06').status).toBe('completed');
    expect(challengeState(c, done, '2026-04-01').status).toBe('completed');
  });

  it('a cancelled challenge stays cancelled whatever the progress', () => {
    const c = challenge({ cancelledAt: '2026-03-03T10:00:00.000Z' });
    expect(challengeState(c, input(['2026-03-02', '2026-03-03', '2026-03-04']), '2026-03-04').status).toBe('cancelled');
  });

  it('gives the same result for the same data (idempotent)', () => {
    const data = input(['2026-03-03', '2026-03-02']);
    expect(challengeState(challenge(), data, '2026-03-04')).toEqual(challengeState(challenge(), data, '2026-03-04'));
  });
});

describe('challenge progress by stars (RF13)', () => {
  const stars = (patch: Partial<Challenge> = {}) => challenge({ kind: 'stars', target: 30, ...patch });

  it('adds the stars earned from the creation day, not the ones before', () => {
    const s = challengeState(stars(), input([], { '2026-03-01': 40, '2026-03-02': 25 }), '2026-03-02');
    expect(s).toMatchObject({ status: 'active', progress: 25 });
  });

  it('is reached across days and keeps the first day it was reached', () => {
    const s = challengeState(stars(), input([], { '2026-03-02': 25, '2026-03-03': 10, '2026-03-04': 20 }), '2026-03-05');
    expect(s).toMatchObject({ status: 'completed', progress: 30, completedDay: '2026-03-03' });
  });

  it('respects the deadline', () => {
    const c = stars({ deadline: '2026-03-02' });
    const s = challengeState(c, input([], { '2026-03-02': 10, '2026-03-03': 40 }), '2026-03-03');
    expect(s).toMatchObject({ status: 'expired', progress: 10 });
  });

  it('spending is not an input: only earned stars are, so it cannot reduce progress', () => {
    const before = challengeState(stars(), input([], { '2026-03-02': 25 }), '2026-03-02');
    const afterSpending = challengeState(stars(), input([], { '2026-03-02': 25 }), '2026-03-03');
    expect(afterSpending.progress).toBe(before.progress);
  });
});

describe('ordering and picks', () => {
  const item = (c: Challenge, data = input()) => ({ challenge: c, state: challengeState(c, data, '2026-03-04') });

  it('lists active first, then done, expired and cancelled', () => {
    const items = [
      item(challenge({ id: 'x', cancelledAt: 'z' })),
      item(challenge({ id: 'y', deadline: '2026-03-03' })),
      item(challenge({ id: 'd', target: 1 }), input(['2026-03-03'])),
      item(challenge({ id: 'a' })),
    ];
    expect(sortChallenges(items).map((i) => i.challenge.id)).toEqual(['a', 'd', 'y', 'x']);
  });

  it('celebrates what was reached and not yet seen, and not what was seen', () => {
    const done = input(['2026-03-03']);
    const unseen = item(challenge({ id: 'u', target: 1 }), done);
    const seen = item(challenge({ id: 's', target: 1, celebratedAt: '2026-03-04T10:00:00.000Z' }), done);
    expect(pendingCelebrations([unseen, seen]).map((i) => i.challenge.id)).toEqual(['u']);
  });

  it('shows the active challenge closest to done', () => {
    const data = input(['2026-03-02']);
    const far = item(challenge({ id: 'far', target: 10 }), data);
    const near = item(challenge({ id: 'near', target: 2 }), data);
    expect(activeChallenge([far, near])?.challenge.id).toBe('near');
    expect(activeChallenge([])).toBeNull();
  });
});

describe('message validity window (RF14)', () => {
  const m = message(); // Tuesday 3 to Thursday 5 March
  it('is scheduled before the start, valid from start to end both included, expired after', () => {
    expect(messageStatus(m, '2026-03-02')).toBe('upcoming');
    expect(messageStatus(m, '2026-03-03')).toBe('active');
    expect(messageStatus(m, '2026-03-05')).toBe('active');
    expect(messageStatus(m, '2026-03-06')).toBe('expired');
  });
  it('is cancelled whatever the day', () => {
    expect(messageStatus(message({ cancelledAt: 'x' }), '2026-03-04')).toBe('cancelled');
  });
  it('the child sees the most recently created valid message only', () => {
    const older = message({ id: 'a', createdAt: '2026-03-01T08:00:00.000Z' });
    const newer = message({ id: 'b', createdAt: '2026-03-02T08:00:00.000Z' });
    const expired = message({ id: 'c', createdAt: '2026-03-02T09:00:00.000Z', endDay: '2026-03-03' });
    expect(currentMessage([older, newer, expired], '2026-03-04')?.id).toBe('b');
    expect(currentMessage([older, newer, expired], '2026-03-06')).toBeNull();
    expect(currentMessage([], '2026-03-04')).toBeNull();
  });
  it('sorts valid, scheduled, expired, cancelled', () => {
    const list = [
      message({ id: 'x', cancelledAt: 'z' }),
      message({ id: 'e', endDay: '2026-03-01', startDay: '2026-03-01' }),
      message({ id: 'u', startDay: '2026-03-10', endDay: '2026-03-11' }),
      message({ id: 'a' }),
    ];
    expect(sortMessages(list, '2026-03-04').map((i) => i.id)).toEqual(['a', 'u', 'e', 'x']);
  });
});

describe('validation', () => {
  const today = '2026-03-02';
  const ok = { kind: 'days' as const, target: '3', message: ' ¡Tres días! ', deadline: '' };

  it('accepts a good challenge, trims the text and reads the target', () => {
    expect(validateChallengeDraft(ok, today)).toEqual({
      ok: true,
      value: { kind: 'days', target: 3, message: '¡Tres días!', deadline: null },
    });
  });
  it('rejects empty and too long text', () => {
    expect(validateChallengeDraft({ ...ok, message: '  ' }, today)).toMatchObject({ errors: { message: 'text-empty' } });
    expect(validateChallengeDraft({ ...ok, message: 'a'.repeat(141) }, today)).toMatchObject({ errors: { message: 'text-long' } });
    expect(validateChallengeDraft({ ...ok, message: 'a'.repeat(140) }, today).ok).toBe(true);
  });
  it('rejects targets that are not whole numbers or out of range for the kind', () => {
    for (const target of ['0', '31', '1.5', '', 'x']) {
      expect(validateChallengeDraft({ ...ok, target }, today).ok, target).toBe(false);
    }
    expect(validateChallengeDraft({ ...ok, kind: 'stars', target: 500 }, today).ok).toBe(true);
    expect(validateChallengeDraft({ ...ok, kind: 'stars', target: 501 }, today)).toMatchObject({ errors: { target: 'target-range' } });
  });
  it('rejects a deadline in the past unless it is the one being kept', () => {
    expect(validateChallengeDraft({ ...ok, deadline: '2026-03-01' }, today)).toMatchObject({ errors: { deadline: 'day-past' } });
    expect(validateChallengeDraft({ ...ok, deadline: '2026-03-01' }, today, '2026-03-01').ok).toBe(true);
    expect(validateChallengeDraft({ ...ok, deadline: '2026-02-30' }, today)).toMatchObject({ errors: { deadline: 'day-invalid' } });
    expect(validateChallengeDraft({ ...ok, deadline: today }, today).ok).toBe(true);
  });

  const msg = { text: '¡Hola!', startDay: today, endDay: '2026-03-05' };
  it('accepts a message and requires an end', () => {
    expect(validateMessageDraft(msg, today).ok).toBe(true);
    expect(validateMessageDraft({ ...msg, endDay: null }, today)).toMatchObject({ errors: { endDay: 'end-required' } });
    expect(validateMessageDraft({ ...msg, text: '' }, today)).toMatchObject({ errors: { text: 'text-empty' } });
  });
  it('rejects an end before the start or before today, and spans over 366 days', () => {
    expect(validateMessageDraft({ ...msg, startDay: '2026-03-04', endDay: '2026-03-03' }, today)).toMatchObject({ errors: { endDay: 'end-before-start' } });
    expect(validateMessageDraft({ ...msg, endDay: '2026-03-01' }, today)).toMatchObject({ errors: { endDay: 'day-past' } });
    expect(validateMessageDraft({ ...msg, endDay: addDays(today, 365) }, today).ok).toBe(true);
    expect(validateMessageDraft({ ...msg, endDay: addDays(today, 366) }, today)).toMatchObject({ errors: { endDay: 'span-long' } });
  });
});
