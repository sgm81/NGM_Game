export type KeypadKey = { kind: 'digit'; digit: number } | { kind: 'delete' };

export interface KeypadLabels {
  /** Name of the display, e.g. «Número escrito». */
  display: string;
  /** Said by the display when nothing is typed, e.g. «ninguno». */
  empty: string;
  delete: string;
  /** Name of a digit key, e.g. «Número 7». */
  digit: (digit: number) => string;
}

export interface NumberKeypadProps {
  /** Digits typed so far (`''` when none). */
  value: string;
  disabled: boolean;
  labels: KeypadLabels;
  onKey: (key: KeypadKey) => void;
}

/** Digits in the order of a phone: 1-2-3 / 4-5-6 / 7-8-9, then 0 wide and delete. */
const ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/** On-screen keypad: a big display of the typed number, ten digits and a delete key (RF07). */
export function NumberKeypad({ value, disabled, labels, onKey }: NumberKeypadProps) {
  return (
    <div className="nubo-keypad" data-testid="keypad">
      <div
        role="status"
        aria-label={`${labels.display}: ${value === '' ? labels.empty : value}`}
        data-testid="keypad-display"
        data-value={value}
        className="nubo-keypad-display"
      >
        <span aria-hidden="true">{value === '' ? '\u00A0' : value}</span>
      </div>
      <div className="nubo-keypad-keys">
        {ROWS.map((digit) => (
          <button
            key={digit}
            type="button"
            className="nubo-key"
            data-testid={`key-${digit}`}
            aria-label={labels.digit(digit)}
            disabled={disabled}
            onClick={() => onKey({ kind: 'digit', digit })}
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          className="nubo-key nubo-key-zero"
          data-testid="key-0"
          aria-label={labels.digit(0)}
          disabled={disabled}
          onClick={() => onKey({ kind: 'digit', digit: 0 })}
        >
          0
        </button>
        <button
          type="button"
          className="nubo-key nubo-key-delete"
          data-testid="key-delete"
          aria-label={labels.delete}
          disabled={disabled}
          onClick={() => onKey({ kind: 'delete' })}
        >
          <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false" className="size-8">
            <path
              d="M14 9 H34 V31 H14 L5 20 Z M20 15 L28 25 M28 15 L20 25"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
