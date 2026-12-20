import type { Attempt, AttemptExposure } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { makeAnswers } from './fixtures';
import { supportReport } from './support-report';

const exposure = (over: Partial<AttemptExposure>): AttemptExposure => ({
  mode: 'brief', plannedMs: 4000, shownMs: 4000, shown: ['objects'], hidden: [], replays: 0, visualSupport: true, ...over,
});
const with_ = (attempts: Attempt[], e: AttemptExposure, firstTryUnaided = true): Attempt[] =>
  attempts.map((a) => ({ ...a, exposure: e, firstTryUnaided }));

describe('informe con y sin apoyo visual (RF21)', () => {
  it('reparte las respuestas, los aciertos sin ayuda y las ayudas', () => {
    const seen = makeAnswers('counting', 2, [true, true, true, true, false, false]); // 6 con apoyo, 4 aciertos
    const memory = [
      ...with_(makeAnswers('counting', 2, [true]), exposure({ visualSupport: false, hidden: ['objects'] })), // acierto sin ayuda
      ...with_(makeAnswers('counting', 2, [true, true]), exposure({ replays: 1, visualSupport: false, hidden: ['objects'] }), false),
      ...with_(makeAnswers('counting', 2, [false]), exposure({ visualSupport: false, hidden: ['objects'] })),
    ];
    expect(supportReport([...seen, ...memory])).toEqual({
      withSupport: { answered: 6, hits: 4, helps: 0 },
      withoutSupport: { answered: 4, hits: 1, helps: 2 },
    });
  });

  it('los intentos antiguos, sin exposición, cuentan como con apoyo', () => {
    expect(supportReport(makeAnswers('counting', 1, [true, false]))).toEqual({
      withSupport: { answered: 2, hits: 1, helps: 0 },
      withoutSupport: { answered: 0, hits: 0, helps: 0 },
    });
  });

  it('una respuesta con ayuda que acabó a la vista cuenta con apoyo, con su ayuda', () => {
    const helped = with_(makeAnswers('counting', 2, [true]), exposure({ replays: 2, visualSupport: true }), false);
    expect(supportReport(helped)).toEqual({
      withSupport: { answered: 1, hits: 0, helps: 2 },
      withoutSupport: { answered: 0, hits: 0, helps: 0 },
    });
  });

  it('un intento repetido por identificador cuenta una vez, y sin práctica son ceros', () => {
    const [a] = makeAnswers('counting', 1, [true]);
    expect(supportReport([a!, a!]).withSupport.answered).toBe(1);
    expect(supportReport([]).withoutSupport).toEqual({ answered: 0, hits: 0, helps: 0 });
  });
});
