import {
  challengeState,
  isOpen,
  messageStatus,
  type Challenge,
  type ChallengeState,
  type ChallengeValues,
  type Message,
  type MessageValues,
  type ProgressInput,
} from '@nubo/challenges-engine';
import { LOCAL_LEARNER_ID } from '@nubo/exercise-engine';
import { dayKey } from '../family/calendar';
import { InMemoryChallengesRepository, type ChallengesRepository, type StorageHandle } from '../storage';
import { loadHistory } from '../wardrobe/service';
import { progressInputOf } from './inputs';

export interface ChallengesData {
  challenges: Challenge[];
  messages: Message[];
  input: ProgressInput;
}

export const EMPTY_DATA: ChallengesData = {
  challenges: [],
  messages: [],
  input: { practiceDays: new Set(), starsByDay: new Map() },
};

export interface ChallengeItem {
  challenge: Challenge;
  state: ChallengeState;
}

export const withState = (data: ChallengesData, today: string): ChallengeItem[] =>
  data.challenges.map((challenge) => ({ challenge, state: challengeState(challenge, data.input, today) }));

const fallbackRepositories = new WeakMap<StorageHandle, ChallengesRepository>();

/** The challenges repository of a storage handle (tests without one get a private in-memory one). */
export function challengesOf(storage: StorageHandle): ChallengesRepository {
  if (storage.challenges) return storage.challenges;
  let repository = fallbackRepositories.get(storage);
  if (!repository) {
    repository = new InMemoryChallengesRepository();
    fallbackRepositories.set(storage, repository);
  }
  return repository;
}

/** Everything the panel and the child's welcome need, read from the device. The child and the panel read the same data. */
export async function loadChallengesData(storage: StorageHandle): Promise<ChallengesData> {
  const repository = challengesOf(storage);
  const [{ attempts, sessions }, challenges, messages] = await Promise.all([
    loadHistory(storage),
    repository.loadChallenges(),
    repository.loadMessages(),
  ]);
  return { challenges, messages, input: progressInputOf(sessions, attempts) };
}

// Operations of one storage run one after another, so a double tap or two quick saves see what the first left.
const queues = new WeakMap<StorageHandle, Promise<unknown>>();
function serial<T>(storage: StorageHandle, task: () => Promise<T>): Promise<T> {
  const run = (queues.get(storage) ?? Promise.resolve()).then(task, task);
  queues.set(storage, run.catch(() => undefined));
  return run;
}

export interface WriteOptions {
  now?: () => Date;
  newId?: () => string;
}
const clock = (o: WriteOptions) => (o.now ?? (() => new Date()))();

export function createChallenge(storage: StorageHandle, values: ChallengeValues, options: WriteOptions = {}): Promise<Challenge> {
  return serial(storage, async () => {
    const now = clock(options);
    const challenge: Challenge = {
      id: (options.newId ?? (() => crypto.randomUUID()))(),
      learnerId: LOCAL_LEARNER_ID,
      kind: values.kind,
      target: values.target,
      message: values.message,
      startDay: dayKey(now),
      deadline: values.deadline,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      cancelledAt: null,
      celebratedAt: null,
    };
    await challengesOf(storage).saveChallenge(challenge);
    return challenge;
  });
}

async function openChallenge(storage: StorageHandle, id: string, today: string) {
  const data = await loadChallengesData(storage);
  const challenge = data.challenges.find((c) => c.id === id);
  if (!challenge || !isOpen(challengeState(challenge, data.input, today))) return null;
  return challenge;
}

/** Edits an active challenge (its kind never changes). Resolves to null when it can no longer be changed. */
export function updateChallenge(
  storage: StorageHandle,
  id: string,
  values: Omit<ChallengeValues, 'kind'>,
  options: WriteOptions = {},
): Promise<Challenge | null> {
  return serial(storage, async () => {
    const now = clock(options);
    const current = await openChallenge(storage, id, dayKey(now));
    if (!current) return null;
    const next = { ...current, target: values.target, message: values.message, deadline: values.deadline, updatedAt: now.toISOString() };
    await challengesOf(storage).saveChallenge(next);
    return next;
  });
}

export function cancelChallenge(storage: StorageHandle, id: string, options: WriteOptions = {}): Promise<boolean> {
  return serial(storage, async () => {
    const now = clock(options);
    const current = await openChallenge(storage, id, dayKey(now));
    if (!current) return false;
    await challengesOf(storage).saveChallenge({ ...current, cancelledAt: now.toISOString(), updatedAt: now.toISOString() });
    return true;
  });
}

/** The child has seen the celebration of these challenges: it will not be shown again. */
export function markCelebrated(storage: StorageHandle, ids: readonly string[], options: WriteOptions = {}): Promise<void> {
  return serial(storage, async () => {
    const repository = challengesOf(storage);
    const at = clock(options).toISOString();
    for (const challenge of await repository.loadChallenges()) {
      if (ids.includes(challenge.id) && challenge.celebratedAt === null) await repository.saveChallenge({ ...challenge, celebratedAt: at });
    }
  });
}

export function createMessage(storage: StorageHandle, values: MessageValues, options: WriteOptions = {}): Promise<Message> {
  return serial(storage, async () => {
    const at = clock(options).toISOString();
    const message: Message = {
      id: (options.newId ?? (() => crypto.randomUUID()))(),
      learnerId: LOCAL_LEARNER_ID,
      ...values,
      createdAt: at,
      updatedAt: at,
      cancelledAt: null,
    };
    await challengesOf(storage).saveMessage(message);
    return message;
  });
}

async function openMessage(storage: StorageHandle, id: string, today: string) {
  const message = (await challengesOf(storage).loadMessages()).find((m) => m.id === id);
  const status = message && messageStatus(message, today);
  return message && (status === 'active' || status === 'upcoming') ? message : null;
}

export function updateMessage(storage: StorageHandle, id: string, values: MessageValues, options: WriteOptions = {}): Promise<Message | null> {
  return serial(storage, async () => {
    const now = clock(options);
    const current = await openMessage(storage, id, dayKey(now));
    if (!current) return null;
    const next = { ...current, ...values, updatedAt: now.toISOString() };
    await challengesOf(storage).saveMessage(next);
    return next;
  });
}

export function cancelMessage(storage: StorageHandle, id: string, options: WriteOptions = {}): Promise<boolean> {
  return serial(storage, async () => {
    const now = clock(options);
    const current = await openMessage(storage, id, dayKey(now));
    if (!current) return false;
    await challengesOf(storage).saveMessage({ ...current, cancelledAt: now.toISOString(), updatedAt: now.toISOString() });
    return true;
  });
}
