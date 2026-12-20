import type { DayKey } from './days';
import type { Message } from './types';

export type MessageStatus = 'upcoming' | 'active' | 'expired' | 'cancelled';

/** Status as of `today` (an injected local day). Both ends of the window are inclusive. */
export function messageStatus(message: Message, today: DayKey): MessageStatus {
  if (message.cancelledAt !== null) return 'cancelled';
  if (today < message.startDay) return 'upcoming';
  if (today > message.endDay) return 'expired';
  return 'active';
}

const newestFirst = (a: Message, b: Message) =>
  a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : a.id < b.id ? 1 : a.id > b.id ? -1 : 0;

/** The message the child sees: the most recently created one that is valid today. */
export function currentMessage(messages: readonly Message[], today: DayKey): Message | null {
  return [...messages].filter((m) => messageStatus(m, today) === 'active').sort(newestFirst)[0] ?? null;
}

const GROUP: Record<MessageStatus, number> = { active: 0, upcoming: 1, expired: 2, cancelled: 3 };

/** Display order for the adult: valid first, then scheduled, expired, cancelled; newest first inside each group. */
export function sortMessages(messages: readonly Message[], today: DayKey): Message[] {
  return [...messages].sort((a, b) => GROUP[messageStatus(a, today)] - GROUP[messageStatus(b, today)] || newestFirst(a, b));
}
