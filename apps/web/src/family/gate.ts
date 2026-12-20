export interface GateQuestion {
  a: number;
  b: number;
  answer: number;
}

/** First factor 3..9, second 6..9 (28 products). Never the same question twice in a row. */
export function createGateQuestion(random: () => number = Math.random, previous?: GateQuestion): GateQuestion {
  for (;;) {
    const a = 3 + Math.floor(random() * 7);
    const b = 6 + Math.floor(random() * 4);
    if (previous && previous.a === a && previous.b === b) continue;
    return { a, b, answer: a * b };
  }
}

/** Only a whole number written with digits equal to the product opens the panel. */
export function checkGateAnswer(question: GateQuestion, text: string): boolean {
  const trimmed = text.trim();
  return /^\d{1,4}$/.test(trimmed) && Number(trimmed) === question.answer;
}
