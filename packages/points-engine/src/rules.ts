/**
 * Earning rules (RF15). Stars are earned, never lost for mistakes.
 *
 * PENDING PEDAGOGICAL REVIEW: these values are a provisional product decision. A specialist must
 * review them (for instance, that +1 per answer does not encourage answering without thinking)
 * before they are taken as final. Because stars are derived from stored attempts, changing a value
 * recalculates the ledger; nothing is frozen.
 */
export const STARS_PER_ANSWER = 1;
export const STARS_FIRST_TRY = 1;
export const STARS_ACTIVITY_COMPLETE = 5;
