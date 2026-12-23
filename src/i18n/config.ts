/**
 * How Hindi labels appear. Defaulted to the plan's recommended option (not chosen by the user):
 *   'both'     English with Hindi beside or under it on navigation, headings, actions, column heads, statuses
 *   'nav-only' Hindi only on navigation and main actions
 *   'switch'   one language at a time (Hindi everywhere a translation exists, chosen by LANGUAGE below)
 */
export type HindiMode = 'both' | 'nav-only' | 'switch';
export const HINDI_MODE: HindiMode = 'both';

/** Only used when HINDI_MODE is 'switch'. */
export const SWITCH_LANGUAGE: 'en' | 'hi' = 'en';
