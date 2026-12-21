import { assessmentDonePhrase, type Narrator } from '@nubo/audio-engine';
import { useEffect, useRef } from 'react';
import type { ActivitySnapshot } from '../activity/useActivity';
import { useSettings } from '../settings/SettingsProvider';

type Kind = 'none' | 'loading' | 'presenting' | 'evaluating' | 'feedback' | 'stopped' | 'done' | 'other';

function kindOf(snapshot: ActivitySnapshot): Kind {
  if (snapshot.status === 'done') return 'done';
  if (snapshot.matches({ running: 'presenting' })) return 'presenting';
  if (snapshot.matches({ running: 'evaluating' })) return 'evaluating';
  if (snapshot.matches({ running: 'feedback' })) return 'feedback';
  if (snapshot.matches('paused') || snapshot.matches('hidden')) return 'stopped';
  if (snapshot.matches('loading')) return 'loading';
  return 'other';
}

/**
 * Turns the activity's state changes into narrator events (design D6). Presentation only.
 * In the initial assessment (`gentle`) a correction is a neutral thanks that does not reveal the result.
 */
export function useNarration(
  snapshot: ActivitySnapshot | null,
  narrator: Narrator,
  enabled: boolean,
  options: { gentle?: boolean } = {},
) {
  const gentle = options.gentle ?? false;
  const previous = useRef<{ kind: Kind; exerciseId: string | null }>({ kind: 'none', exerciseId: null });

  useEffect(() => {
    narrator.setEnabled(enabled);
  }, [narrator, enabled]);
  // «Lectura automática» of the family settings (RF11): off, nothing is read by itself.
  const { autoVoice } = useSettings().settings.sound;
  useEffect(() => {
    narrator.setAutoVoice(autoVoice);
  }, [narrator, autoVoice]);

  // What the child chooses is read aloud as they choose it. A selection that was already there
  // (a reload, a resume) is adopted silently.
  const choice = useRef<{ exerciseId: string | null; selection: string | null; hinted: string | null }>({
    exerciseId: null,
    selection: null,
    hinted: null,
  });
  useEffect(() => {
    if (!snapshot) return;
    const exercise = snapshot.context.currentExercise;
    const selection = snapshot.context.selection;
    const seen = choice.current;
    if (kindOf(snapshot) !== 'presenting' || !exercise) {
      choice.current = { ...seen, exerciseId: null, selection: null };
      return;
    }
    if (seen.exerciseId !== exercise.id) {
      choice.current = { exerciseId: exercise.id, selection, hinted: selection ? exercise.id : seen.hinted };
      return;
    }
    if (selection === seen.selection) return;
    choice.current = { ...seen, selection };
    if (!selection) return;
    const first = seen.hinted !== exercise.id;
    if (first) choice.current.hinted = exercise.id;
    narrator.selected(selection, first, exercise);
  }, [snapshot, narrator]);

  useEffect(() => {
    if (!snapshot) return;
    const kind = kindOf(snapshot);
    const exercise = snapshot.context.currentExercise;
    const before = previous.current;
    previous.current = { kind, exerciseId: exercise?.id ?? null };
    if (kind === before.kind && exercise?.id === before.exerciseId) return;

    if (kind === 'presenting' && exercise) {
      if (before.kind !== 'presenting' || before.exerciseId !== exercise.id) narrator.presented(exercise);
    } else if (kind === 'feedback' && exercise && snapshot.context.lastAnswer) {
      if (before.kind === 'presenting' || before.kind === 'evaluating') {
        if (gentle) narrator.acknowledged();
        else narrator.answered(exercise, snapshot.context.lastAnswer.result);
      }
    } else if (kind === 'stopped') {
      if (before.kind !== 'stopped') narrator.stopped();
    } else if (kind === 'done') {
      // A finished activity restored after a reload (before.kind 'none') stays silent.
      if (before.kind !== 'none') {
        narrator.completed();
        if (gentle) narrator.say(assessmentDonePhrase());
      }
    }
  }, [snapshot, narrator, gentle]);
}
