import { diplomaPhrase, type Narrator } from '@nubo/audio-engine';
import { SUBJECTS, type Diploma } from '@nubo/milestones-engine';
import { DiplomaArt, Sparkles } from '@nubo/ui';
import { useEffect, useRef } from 'react';
import { useFeature } from '../settings/SettingsProvider';
import { artOf } from './art';
import { useDiplomas } from './DiplomasProvider';
import { diplomas as text } from './strings';

/** Definition of a diploma's milestone, in whichever subject holds it. */
export function defOf(diploma: Diploma) {
  return SUBJECTS.find((s) => s.id === diploma.subject)?.milestones.find((m) => m.id === diploma.milestone);
}

/**
 * Finish screen (RF16): the diplomas this activity earned, with a gentle spoken «¡Tienes un diploma nuevo!».
 * The voice is said once, only when the activity ran in this very visit (not on a reload) and, being the
 * narrator's, only with the sound on. The picture is the same after a reload: it is derived from the data.
 */
export function NewDiplomas({ sessionId, narrator, announce }: { sessionId: string; narrator: Narrator; announce: boolean }) {
  const { diplomas, refresh, ready } = useDiplomas();
  useEffect(refresh, [refresh]);
  const open = useFeature('diplomas');
  const mine = diplomas.filter((d) => d.sessionId === sessionId);
  const spoken = useRef<string | null>(null);
  useEffect(() => {
    if (!open || !ready || mine.length === 0 || !announce || spoken.current === sessionId) return;
    spoken.current = sessionId;
    narrator.say(diplomaPhrase());
  }, [open, ready, mine.length, announce, sessionId, narrator]);
  if (!open || !ready || mine.length === 0) return null;
  return (
    <div data-testid="new-diplomas" role="status" className="nubo-fade-in relative flex items-center gap-3">
      <Sparkles />
      <span className="sr-only">{mine.length === 1 ? text.newOne : text.newMany(mine.length)}</span>
      {mine.map((d) => {
        const def = defOf(d);
        if (!def) return null;
        const { motif, tier } = artOf(def);
        return <DiplomaArt key={d.id} motif={motif} tier={tier} className="h-16 w-16 shrink-0" data-testid="new-diploma" />;
      })}
      <p aria-hidden="true" className="m-0 text-body font-semibold">
        ✦ {text.newTitle}
      </p>
    </div>
  );
}
