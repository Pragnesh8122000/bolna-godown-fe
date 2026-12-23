import type { LabelKey, Place } from './labels';
import { render } from './translate';

/**
 * A label in English with Hindi, as HINDI_MODE says. `stack` puts Hindi on its own line
 * (navigation, headings, column heads); otherwise it sits beside the English word.
 */
export function L({ k, place = 'text', stack = false }: { k: LabelKey; place?: Place; stack?: boolean }) {
  const r = render(k, place);
  return (
    <>
      <span lang={r.primaryLang}>{r.primary}</span>
      {r.secondary && (stack
        ? <span className="hi" lang="hi">{r.secondary}</span>
        : <> <span className="hi-inline" lang="hi">{r.secondary}</span></>)}
    </>
  );
}
