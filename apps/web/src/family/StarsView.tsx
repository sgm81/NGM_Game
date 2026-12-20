import { StarShape } from '@nubo/ui';
import { buildLedger, itemById } from '@nubo/points-engine';
import { useMemo } from 'react';
import { starsPanel } from '../wardrobe/strings';
import type { PanelData } from './panel-data';

/** «MM-DD» local day as «lun 2 mar 2026»: the day of a movement, in the device's local time. */
export function formatDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

/** The stars ledger (RF15): every movement with day, concept, variation and resulting balance, newest first. Read only. */
export function StarsView({ data }: { data: PanelData }) {
  const ledger = useMemo(
    () => buildLedger({ attempts: data.attempts, sessions: data.sessions, purchases: data.purchases }, (id) => itemById(id)?.name),
    [data],
  );
  const rows = [...ledger.entries].reverse();
  return (
    <div className="grid gap-4" data-testid="stars-view">
      <p className="m-0 text-body text-ink-soft">{starsPanel.intro}</p>
      <p className="m-0 flex items-center gap-3 text-prompt font-semibold" data-testid="stars-balance-panel">
        <StarShape className="size-9 shrink-0" />
        <span>
          {starsPanel.balance}: <span data-testid="panel-balance">{starsPanel.balanceValue(ledger.balance)}</span>
        </span>
      </p>
      {rows.length === 0 ? (
        <p className="m-0 text-body" data-testid="stars-empty">
          {starsPanel.empty}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-body" data-testid="ledger">
            <caption className="sr-only">{starsPanel.caption}</caption>
            <thead>
              <tr>
                <th scope="col" className="border-b-2 border-ink-soft p-2">{starsPanel.colDay}</th>
                <th scope="col" className="border-b-2 border-ink-soft p-2">{starsPanel.colConcept}</th>
                <th scope="col" className="border-b-2 border-ink-soft p-2 text-right">{starsPanel.colChange}</th>
                <th scope="col" className="border-b-2 border-ink-soft p-2 text-right">{starsPanel.colBalance}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} data-testid="ledger-row" data-kind={row.kind}>
                  <td className="border-b border-ink-soft/40 p-2" data-testid="ledger-day">{formatDay(row.day)}</td>
                  <td className="border-b border-ink-soft/40 p-2" data-testid="ledger-concept">{row.concept}</td>
                  <td className="border-b border-ink-soft/40 p-2 text-right font-semibold" data-testid="ledger-delta">
                    <span aria-hidden="true">{row.delta > 0 ? starsPanel.gain(row.delta) : starsPanel.spend(row.delta)}</span>
                    <span className="sr-only">
                      {row.delta > 0 ? `${row.delta} ${starsPanel.gainText}` : `${Math.abs(row.delta)} ${starsPanel.spendText}`}
                    </span>
                  </td>
                  <td className="border-b border-ink-soft/40 p-2 text-right" data-testid="ledger-balance">{row.balance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="m-0 text-base text-ink-soft">{starsPanel.rule}</p>
    </div>
  );
}
