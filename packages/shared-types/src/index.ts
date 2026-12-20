/** Phase of the exercise currently shown in an activity. */
export type ExercisePhase = 'presenting' | 'evaluating' | 'feedback';

/** Lifecycle status of a persisted activity session. */
export type SessionStatus = 'in_progress' | 'paused' | 'completed';

export type Skill = 'counting' | 'comparison' | 'addition';
export type ExerciseLevel = 1 | 2;
export type ThemeId = 'enchanted-forest' | 'floating-islands' | 'magic-sea' | 'ballet-stage';

/** Point of a scene in normalized coordinates (0..1 on both axes). */
export interface ScenePoint {
  x: number;
  y: number;
}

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
    };

export interface ExerciseOption {
  id: string;
  label: string;
  /** A digit to tap, or a group of the scene to tap. */
  kind: 'number' | 'group';
}

/** How the child answers: tapping one of the options, or typing the number on an on-screen keypad. */
export type AnswerMode = 'options' | 'keypad';

/** How the stimulus was shown (RF21). Always visible in this version. */
export interface ExerciseExposure {
  mode: 'visible';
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
  /** First try and no help. Always true in this version (no aids, no second try). */
  firstTryUnaided: boolean;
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
