import { cn } from '@nubo/ui';
import type { ReactNode } from 'react';
import { adult } from '../challenges/strings';

/** A labelled field with help and an error in text (never only color). */
export function Field(props: { id: string; label: string; help?: string; error?: string; children: (aria: { id: string; 'aria-describedby': string; 'aria-invalid': true | undefined }) => ReactNode }) {
  const { id, label, help, error, children } = props;
  const describedBy = [help ? `${id}-help` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ');
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {help && (
        <span id={`${id}-help`} className="text-base text-ink-soft">
          {help}
        </span>
      )}
      {error && (
        <span id={`${id}-error`} className="text-base font-semibold text-ink" data-testid={`${id}-error`}>
          <span aria-hidden="true">⚠ </span>
          {error}
        </span>
      )}
    </div>
  );
}

export const inputClass = 'min-h-11 rounded-control border-2 border-ink-soft bg-snow px-3 py-2 text-body text-ink';

/** Status with icon and text. */
export function StatusBadge({ icon, text, status }: { icon: string; text: string; status: string }) {
  return (
    <span
      data-testid="status"
      data-status={status}
      className={cn(
        'inline-flex items-center gap-1 rounded-pill border-2 px-3 text-base font-semibold',
        status === 'active' || status === 'completed' ? 'border-success bg-snow' : 'border-dashed border-gold-deep bg-parchment',
      )}
    >
      <span aria-hidden="true">{icon}</span>
      {text}
    </span>
  );
}

/** Edit and cancel, with the confirmation inline (no modal, so there is no focus trap). */
export function ItemActions(props: {
  confirming: boolean;
  ask: string;
  onEdit: () => void;
  onAskCancel: () => void;
  onConfirm: () => void;
  onKeep: () => void;
  busy?: boolean;
}) {
  const button = 'min-h-11 min-w-11 cursor-pointer rounded-control border-2 border-ink-soft bg-snow px-4 font-semibold text-ink';
  if (props.confirming) {
    return (
      <div role="group" aria-label={props.ask} className="flex flex-wrap items-center gap-2" data-testid="confirm-cancel">
        <span className="font-semibold">{props.ask}</span>
        <button type="button" className={cn(button, 'bg-ink text-snow')} onClick={props.onConfirm} disabled={props.busy} data-testid="cancel-yes">
          {adult.cancelYes}
        </button>
        <button type="button" className={button} onClick={props.onKeep} data-testid="cancel-no">
          {adult.cancelNo}
        </button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={button} onClick={props.onEdit} data-testid="edit">
        {adult.edit}
      </button>
      <button type="button" className={button} onClick={props.onAskCancel} data-testid="cancel">
        {adult.cancel}
      </button>
    </div>
  );
}
