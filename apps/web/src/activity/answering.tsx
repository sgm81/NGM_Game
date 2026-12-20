import type { ActivityContext, ActivityEvent } from '@nubo/exercise-engine';
import type { KeypadKey, SceneLabels } from '@nubo/exercise-renderers';
import { typedOf } from '@nubo/exercise-engine';
import { MagicButton, StarShape, type OptionCardState } from '@nubo/ui';
import { strings } from '../strings';

/** Text of the scene that does not come from the exercise: the keypad names and the «elegida» mark. */
export const sceneLabels: SceneLabels = {
  selected: strings.optionSelected,
  covered: strings.stimulusCovered,
  keypad: {
    display: strings.keypadDisplay,
    empty: strings.keypadEmpty,
    delete: strings.keypadDelete,
    digit: strings.keypadDigit,
  },
};

/** What the scene needs to let the child choose: the picked option, the typed number and the key handler. */
export function answerControls(context: ActivityContext, send: (event: ActivityEvent) => void) {
  return {
    // While the correction shows, the display keeps the number that was sent.
    typed: typedOf(context.selection ?? context.lastAnswer?.optionId),
    onSelect: (optionId: string) => send({ type: 'SELECT', optionId }),
    onKey: (key: KeypadKey) => send(key.kind === 'digit' ? { type: 'TYPE_DIGIT', digit: key.digit } : { type: 'DELETE_DIGIT' }),
  };
}

/** `selected` for the option that is picked and not sent yet; otherwise the state given. */
export function withSelection(state: OptionCardState, selectedId: string | null, optionId: string): OptionCardState {
  return state === 'idle' && selectedId === optionId ? 'selected' : state;
}

/** The big «¡Listo!» button: it sends the chosen answer. Disabled while nothing is chosen. */
export function ConfirmButton({ disabled, onConfirm }: { disabled: boolean; onConfirm: () => void }) {
  return (
    <MagicButton data-testid="confirm" className="ml-auto min-h-[4.5rem] px-10 text-prompt" disabled={disabled} onClick={onConfirm}>
      <StarShape className="size-9" />
      {strings.confirm}
    </MagicButton>
  );
}
