import { SUBJECTS } from '@nubo/milestones-engine';
import { DiplomaArt, MagicButton, Mascot, Panel, SkyBackground } from '@nubo/ui';
import { leaveFamily } from '../family/route';
import { artOf } from './art';
import { useDiplomas } from './DiplomasProvider';
import { diplomas as text } from './strings';

/**
 * «Mis diplomas» (RF16): the earned diplomas in colour and the ones still to win as dashed silhouettes.
 * It is all pictures: nothing has to be read to enjoy it. A layer like the dressing room: the activity
 * under it is paused and inert.
 */
export default function DiplomasGallery() {
  const { diplomas, ready, failed } = useDiplomas();
  const earnedIds = new Set(diplomas.map((d) => d.milestone));
  return (
    <div className="fixed inset-0 z-40 overflow-auto" data-testid="diplomas-area">
      <SkyBackground />
      <main className="nubo-screen" data-testid="diplomas" data-state="diplomas">
        <header className="nubo-header">
          <Panel className="flex flex-wrap items-center gap-4 px-6 py-3">
            <h1 className="m-0 text-prompt font-semibold">{text.title}</h1>
            <MagicButton variant="secondary" className="ml-auto" data-testid="diplomas-back" aria-label={text.backLabel} onClick={leaveFamily}>
              {text.back}
            </MagicButton>
          </Panel>
        </header>
        <div className="nubo-mascot-zone" style={{ position: 'sticky', top: '0.75rem', alignSelf: 'start' }}>
          <Mascot state={diplomas.length > 0 ? 'celebrate' : 'greet'} data-testid="diplomas-mascot" />
        </div>
        <div className="nubo-content">
          {!ready ? (
            <Panel>
              <p role="status" className="m-0 text-body">{text.loading}</p>
            </Panel>
          ) : failed ? (
            <Panel>
              <p role="alert" className="m-0 text-body">{text.loadFailed}</p>
            </Panel>
          ) : (
            SUBJECTS.map((subject) => (
              <Panel key={subject.id} className="grid gap-3" data-testid={`gallery-${subject.id}`}>
                <h2 className="m-0 text-body font-semibold text-ink-soft">
                  {subject.name} · <span data-testid="gallery-count">{text.count(subject.milestones.filter((m) => earnedIds.has(m.id)).length, subject.milestones.length)}</span>
                </h2>
                <ul className="m-0 grid list-none grid-cols-3 gap-4 p-0 sm:grid-cols-4 lg:grid-cols-6">
                  {subject.milestones.map((m) => {
                    const earned = earnedIds.has(m.id);
                    const { motif, tier } = artOf(m);
                    return (
                      <li
                        key={m.id}
                        data-testid="gallery-item"
                        data-state={earned ? 'earned' : 'pending'}
                        data-milestone={m.id}
                        role="img"
                        aria-label={earned ? text.earnedLabel(m.name) : text.pendingLabel}
                        className="grid place-items-center"
                      >
                        <DiplomaArt motif={motif} tier={tier} locked={!earned} className="aspect-square w-full max-w-36" />
                      </li>
                    );
                  })}
                </ul>
              </Panel>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
