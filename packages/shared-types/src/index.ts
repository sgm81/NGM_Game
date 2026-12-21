/** Phase of the exercise currently shown in an activity. */
export type ExercisePhase = 'presenting' | 'evaluating' | 'feedback';

/** Lifecycle status of a persisted activity session. */
export type SessionStatus = 'in_progress' | 'paused' | 'completed';

export type Skill = 'counting' | 'comparison' | 'addition' | 'shapes' | 'series' | 'letters' | 'sounds';
export type ExerciseLevel = 1 | 2;
export type ThemeId = 'enchanted-forest' | 'floating-islands' | 'magic-sea' | 'ballet-stage';

/** Point of a scene in normalized coordinates (0..1 on both axes). */
export interface ScenePoint {
  x: number;
  y: number;
}

/** Basic flat shapes of the shapes skill. */
export type ShapeKind = 'circle' | 'square' | 'triangle' | 'rectangle';
export type ShapeColor = 'berry' | 'gold' | 'sky' | 'mint' | 'violet' | 'orange';
export type ShapeSize = 'small' | 'medium' | 'large';

/** One drawn shape: which shape it is and how it looks (colour, size and turn never change what it is). */
export interface ShapeSpec {
  kind: ShapeKind;
  color: ShapeColor;
  size: ShapeSize;
  /** Turn in whole degrees, 0..359. */
  rotation: number;
  /** Width over height of a rectangle (at least 1.7). Absent for the other shapes. */
  aspect?: number;
}

/** `name`: find the named shape. `match`: same shape as the model. `odd`: the one with a different shape. */
export type ShapesTask = 'name' | 'match' | 'odd';

/** One figure of a series: a shape in a colour. Only one of the two changes along a series. */
export type SeriesKind = 'circle' | 'square' | 'triangle' | 'star' | 'heart';
export interface SeriesItem {
  kind: SeriesKind;
  color: ShapeColor;
}
/** Unit of the pattern: `AB`, `ABB`, `ABC` or `AAB`. */
export type SeriesPattern = 'AB' | 'ABB' | 'ABC' | 'AAB';
/** `next`: what comes after (the gap is the last one). `missing`: what is missing in the middle. */
export type SeriesTask = 'next' | 'missing';
/** The one property that changes along a series. */
export type SeriesAttribute = 'shape' | 'color';

/** A letter of the reading skills, in capitals: the five vowels and the frequent consonants M P S L T. */
export type LetterId = 'A' | 'E' | 'I' | 'O' | 'U' | 'M' | 'P' | 'S' | 'L' | 'T';
/** A word of the closed vocabulary of the sounds skill (the word itself, without accents). */
export type WordId = 'luna' | 'lupa' | 'casa' | 'cama' | 'pato' | 'pala' | 'sol' | 'sopa' | 'mano' | 'mapa' | 'oso' | 'ojo' | 'tomate';
/** `initial`: which picture starts like the model. `syllable`: which syllable completes the word. */
export type SoundsTask = 'initial' | 'syllable';

/** Parameters of an exercise. Scene, prompt, options and solution all derive from them. */
export type ExerciseParams =
  | { template: 'counting'; count: number; objects: ScenePoint[] }
  | {
      template: 'comparison';
      left: number;
      right: number;
      leftObjects: ScenePoint[];
      rightObjects: ScenePoint[];
      ask: 'more';
    }
  | {
      template: 'addition';
      a: number;
      b: number;
      aObjects: ScenePoint[];
      bObjects: ScenePoint[];
    }
  | {
      template: 'shapes';
      task: ShapesTask;
      /** The shapes to choose from, in the order of the options (`f0`, `f1`…). */
      shapes: ShapeSpec[];
      /** `name`: the shape asked for. */
      target?: ShapeKind;
      /** `match`: the shape to match. */
      model?: ShapeSpec;
    }
  | {
      template: 'series';
      task: SeriesTask;
      pattern: SeriesPattern;
      attribute: SeriesAttribute;
      /** The whole series (5 to 7 figures), gap included. */
      sequence: SeriesItem[];
      /** Index of the figure that is hidden; the solution is `sequence[gap]`. */
      gap: number;
      /** The figures to choose from, in the order of the options (`s0`, `s1`, `s2`). */
      choices: SeriesItem[];
    }
  | {
      template: 'letters';
      /** The letter whose name is said. */
      target: LetterId;
      /** The letters to choose from, in the order of the options (`l0`, `l1`…). */
      letters: LetterId[];
    }
  | {
      template: 'sounds';
      task: SoundsTask;
      /** `initial`: the model word. */
      target?: WordId;
      /** `initial`: the pictures to choose from, in the order of the options (`w0`, `w1`, `w2`). */
      words?: WordId[];
      /** `syllable`: the word drawn, whose first syllable is shown and second one is missing. */
      word?: WordId;
      /** `syllable`: the first syllable of the word, shown before the gap, in lower case. */
      first?: string;
      /** `syllable`: the second syllables to choose from, in lower case, in the order of the options (`y0`, `y1`, `y2`). */
      syllables?: string[];
    };

export interface ExerciseOption {
  id: string;
  label: string;
  /** A digit to tap, a group of the scene to tap, a shape to tap (the label is the name of its kind), a figure of a series to tap (the label names it), or a letter, a word or a syllable to tap (the label is its name). */
  kind: 'number' | 'group' | 'shape' | 'item' | 'letter' | 'word' | 'syllable';
}

/** How the child answers: tapping one of the options, or typing the number on an on-screen keypad. */
export type AnswerMode = 'options' | 'keypad';

/**
 * How the stimulus is shown (RF21): `visible` during the whole exercise, `brief` visible for a limited
 * time and then covered, `hidden` covered until the child asks to see it.
 */
export type ExposureMode = 'visible' | 'brief' | 'hidden';

/** A part of the stimulus that can be shown or hidden. Only the objects of a scene exist so far. */
export type StimulusPart = 'objects';

export interface ExerciseExposure {
  mode: ExposureMode;
  /** `brief` and `hidden`: how long each showing lasts, in active milliseconds. Absent for `visible`. */
  durationMs?: number;
}

/**
 * Live state of the stimulus of the exercise on screen, saved with the session so a reload resumes the
 * exposure where it was. All times are ACTIVE time of the activity (they stop with the pause).
 */
export interface StimulusState {
  showing: boolean;
  /** Active time when the current showing began; null while covered. */
  sinceMs: number | null;
  /** Time shown in the showings already closed. */
  shownMs: number;
  /** Number of times the stimulus has been shown. */
  showings: number;
  /** Times it was shown again after having been shown: help. */
  replays: number;
}

/** What an attempt records about the stimulus (RF21). Missing in older attempts: visible, with visual support. */
export interface AttemptExposure {
  mode: ExposureMode;
  /** Planned duration of each showing, or null when visible all the time. */
  plannedMs: number | null;
  /** Total time the stimulus was on screen before answering. */
  shownMs: number;
  /** Parts shown at some point. */
  shown: StimulusPart[];
  /** Parts still covered when the child answered. */
  hidden: StimulusPart[];
  /** Times the child asked to see it again (help). */
  replays: number;
  /** The stimulus was on screen at the moment of answering. */
  visualSupport: boolean;
}

/**
 * One generated exercise. Everything needed to show it again exactly as it was,
 * including the order of the options, so a reload restores the same variant.
 */
export interface Exercise {
  id: string;
  /** Template that produced the exercise. */
  template: string;
  version: number;
  seed: number;
  prompt: string;
  skill: Skill;
  level: ExerciseLevel;
  theme: ThemeId;
  /** Kind of object drawn in the scene, e.g. `mushroom`. */
  objectKind: string;
  params: ExerciseParams;
  exposure: ExerciseExposure;
  /** How it is answered. Missing in exercises saved before the keypad existed: treated as `options`. */
  answerMode?: AnswerMode;
  /** Options in the order they are displayed. With `keypad` they are kept (solution, voice) but not drawn. */
  options: ExerciseOption[];
  /** Id of the single correct option, computed before the exercise is shown. */
  solutionOptionId: string;
}

export type AttemptResult = 'correct' | 'incorrect';

/**
 * One submitted answer. The id is created on the client when the child submits,
 * so a later sync can deduplicate attempts by id.
 */
export interface Attempt {
  id: string;
  /** Learner who answered. Always `'local'` in this version (single local learner). */
  learnerId: string;
  sessionId: string;
  exerciseId: string;
  skill: Skill;
  level: ExerciseLevel;
  /** Template that produced the exercise. */
  template: string;
  /** Combination `template:level:values` used by the non-repetition rule. */
  comboKey: string;
  answerOptionId: string;
  result: AttemptResult;
  /** First try and no help: false when the child asked to see the stimulus again. */
  firstTryUnaided: boolean;
  /** How the stimulus was shown. Missing in attempts saved before RF21: treated as visible. */
  exposure?: AttemptExposure;
  /** 1-based position of the attempt within the activity. */
  order: number;
  /** Active time elapsed when the child submitted, in milliseconds. */
  activeMsAtSubmit: number;
  /** Wall-clock submission time, ISO 8601. Informational only. */
  submittedAt: string;
}

/** Persisted state of one practice activity. */
export interface ActivitySession {
  id: string;
  status: SessionStatus;
  /** Accumulated active time in milliseconds. */
  activeMs: number;
  /** Exercise shown or pending, or null before the first one is ready and after closing. */
  currentExercise: Exercise | null;
  phase: ExercisePhase | null;
  /** Number of exercises presented so far, used to request the next one. */
  exercisesPresented: number;
  attemptCount: number;
  /**
   * Attempt created at submit time and not yet confirmed as stored. After a
   * reload it is recorded again; recording is idempotent by id.
   */
  pendingAttempt: Attempt | null;
  /** Option id (or `n<number>` typed on the keypad) chosen and not yet confirmed. Missing means none. */
  selection?: string | null;
  /** State of the stimulus of the exercise on screen. Missing means just shown. */
  stimulus?: StimulusState | null;
  /** Exercises left unanswered when the activity closed (not evaluated). */
  unansweredExerciseIds: string[];
  startedAt: string;
  updatedAt: string;
  completedAt: string | null;
}

/** Learning objective: a skill at a level, e.g. `counting-1`. */
export type ObjectiveId = `${Skill}-${ExerciseLevel}`;

export type ObjectiveStatus = 'unassessed' | 'practicing' | 'low' | 'consolidated';

/**
 * `resume`: the recovery window of a prerequisite closed well and the child goes back to the original objective.
 * `place`: the initial assessment placed a skill at its starting objective (RF04).
 */
export type DecisionOutcome = 'consolidate' | 'stay' | 'remediate' | 'resume' | 'place';

/** What the adaptation decided when a window of five answers closed. */
export interface Decision {
  ruleVersion: number;
  objective: ObjectiveId;
  /** Ids of the five attempts of the window. */
  attemptIds: string[];
  /** Correct first-try unaided answers in the window. */
  correct: number;
  outcome: DecisionOutcome;
  next: ObjectiveId;
  needsExplanation: boolean;
  /** Human-readable reason, in Spanish. */
  reason: string;
  /** Submission time of the fifth attempt (not the current time). */
  decidedAt: string;
}

export interface ObjectiveState {
  status: ObjectiveStatus;
  /** Ids of the attempts of the open window (fewer than five). */
  window: string[];
  windowCorrect: number;
  answered: number;
  correctFirstTry: number;
  lastPracticedAt: string | null;
  lastDecision: Decision | null;
}

export interface SkillState {
  /** Objective the skill is working towards. */
  target: ObjectiveId;
  /**
   * Prerequisite being practised after a poor window, and the objective that caused it.
   * It has its own window of five answers: the exercises of this skill's turns that
   * were the prerequisite, whatever the prerequisite's own open window held.
   */
  remediation: {
    prerequisite: ObjectiveId;
    from: ObjectiveId;
    /** Ids of the attempts of the open recovery window (fewer than five). */
    window: string[];
    windowCorrect: number;
  } | null;
}

/** Everything the adaptation knows; derived only from attempts. */
export interface AdaptiveState {
  objectives: Record<ObjectiveId, ObjectiveState>;
  skills: Record<Skill, SkillState>;
  decisions: Decision[];
}

/** Persisted progress of one learner. */
export interface LearnerProgress extends AdaptiveState {
  learnerId: string;
  ruleVersion: number;
  updatedAt: string;
}
