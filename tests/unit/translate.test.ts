import { describe, expect, it } from 'vitest';
import { LABELS, type LabelKey } from '../../src/i18n/labels';
import { en, render } from '../../src/i18n/translate';

const DEVANAGARI = /[\u0900-\u097F]/;

describe('labels file', () => {
  it('every label has English and Hindi text', () => {
    for (const [key, l] of Object.entries(LABELS)) {
      expect(l.en.trim(), key).not.toBe('');
      expect(DEVANAGARI.test(l.hi), `${key} Hindi is in Devanagari`).toBe(true);
    }
  });
});

describe('render', () => {
  it('both: Hindi with English on labels, not on running text', () => {
    expect(render('stock', 'nav', 'both')).toEqual({ primary: 'Stock', secondary: 'स्टॉक', primaryLang: 'en' });
    expect(render('stock', 'text', 'both').secondary).toBeNull();
  });
  it('nav-only: Hindi on navigation and actions only', () => {
    expect(render('stock', 'heading', 'nav-only').secondary).toBeNull();
    expect(render('signOut', 'action', 'nav-only').secondary).toBe('साइन आउट');
  });
  it('switch: one language at a time', () => {
    expect(render('stock', 'nav', 'switch', 'hi')).toEqual({ primary: 'स्टॉक', secondary: null, primaryLang: 'hi' });
    expect(render('stock', 'nav', 'switch', 'en').primary).toBe('Stock');
  });
  it('en() returns English', () => {
    const k: LabelKey = 'signIn';
    expect(en(k)).toBe('Sign in');
  });
});
