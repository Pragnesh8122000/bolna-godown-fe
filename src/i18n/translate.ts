import { HINDI_MODE, SWITCH_LANGUAGE, type HindiMode } from './config';
import { LABELS, type LabelKey, type Place } from './labels';

export interface Rendered { primary: string; secondary: string | null; primaryLang: 'en' | 'hi' }

/** English text for a label (used for aria-labels, titles and plain strings). */
export function en(key: LabelKey): string {
  return LABELS[key].en;
}

/** What to show for a label at a place, given the Hindi mode. */
export function render(key: LabelKey, place: Place, mode: HindiMode = HINDI_MODE, lang = SWITCH_LANGUAGE): Rendered {
  const l: { en: string; hi: string } = LABELS[key];
  if (mode === 'switch') return { primary: lang === 'hi' ? l.hi : l.en, secondary: null, primaryLang: lang };
  const showHindi = mode === 'both' ? place !== 'text' : place === 'nav' || place === 'action';
  return { primary: l.en, secondary: showHindi && l.hi !== l.en ? l.hi : null, primaryLang: 'en' };
}
