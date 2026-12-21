import { describe, expect, it } from 'vitest';
import { makeAnswers, makeSession } from './fixtures';
import { weeklySummary } from './weekly-summary';

const sessions = [
  makeSession('a', { completedAt: '2026-03-02T10:10:00.000Z' }),
  makeSession('b', { completedAt: '2026-03-02T17:10:00.000Z' }),
  makeSession('c', { completedAt: '2026-03-04T10:10:00.000Z' }),
  makeSession('old', { completedAt: '2026-02-24T10:10:00.000Z' }),
  makeSession('open', { completedAt: null }),
];
const attempts = [
  ...makeAnswers('counting', 1, [true, true, false], { sessionId: 'a', at: '2026-03-02T10:00:00.000Z' }),
  ...makeAnswers('counting', 1, [true, false], { sessionId: 'c', at: '2026-03-04T10:00:00.000Z' }),
  ...makeAnswers('counting', 1, [true, true, true, true], { sessionId: 'old', at: '2026-02-24T10:00:00.000Z' }),
];

describe('weekly summary (RF11, avisos de resultados)', () => {
  it('counts the last seven days, today included', () => {
    const s = weeklySummary(sessions, attempts, '2026-03-05');
    expect(s).toMatchObject({ from: '2026-02-27', to: '2026-03-05', activities: 3, practiceDays: 2, answers: 5, hits: 3 });
  });

  it('a day later the oldest day falls out, and a week later everything has', () => {
    expect(weeklySummary(sessions, attempts, '2026-03-08').activities).toBe(3);
    expect(weeklySummary(sessions, attempts, '2026-03-09')).toMatchObject({ activities: 1, practiceDays: 1, answers: 2 });
    expect(weeklySummary(sessions, attempts, '2026-03-12')).toMatchObject({ activities: 0, practiceDays: 0, answers: 0, hits: 0 });
  });

  it('does not count the future or practice before the window', () => {
    expect(weeklySummary(sessions, attempts, '2026-03-01')).toMatchObject({ activities: 1, answers: 4 });
  });

  it('without practice everything is zero', () => {
    expect(weeklySummary([], [], '2026-03-05')).toMatchObject({ activities: 0, practiceDays: 0, answers: 0, hits: 0 });
  });
});
