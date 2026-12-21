import { hindiPairs } from './hindi';

// The chosen language is remembered in this browser only. Saved data is never translated.
const KEY = 'sdk_lang';
const listeners = new Set();
export const getLanguage = () => (typeof window !== 'undefined' && window.localStorage.getItem(KEY) === 'hi' ? 'hi' : 'en');
export function setLanguage(language) {
  window.localStorage.setItem(KEY, language);
  listeners.forEach((listener) => listener(language));
}
export function onLanguage(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const exact = new Map();
const patterns = [];
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const line of hindiPairs.trim().split('\n')) {
  const cut = line.lastIndexOf('|');
  const [english, hindi] = [line.slice(0, cut), line.slice(cut + 1)];
  if (!english.includes('{}')) { exact.set(english, hindi); continue; }
  patterns.push({ test: new RegExp(`^${english.split('{}').map(escape).join('(.*?)')}$`), hindi, weight: english.replace(/\{\}/g, '').length });
}
// The most specific wording is tried first.
patterns.sort((a, b) => b.weight - a.weight);

function lookUp(text) {
  if (exact.has(text)) return exact.get(text);
  for (const { test, hindi } of patterns) {
    const found = text.match(test);
    if (!found) continue;
    let next = 0;
    // A value that is itself site wording (a field label, a status) is translated too.
    return hindi.replace(/\{\}/g, () => { const value = found[++next]; return exact.get(value.trim()) ?? value; });
  }
  return null;
}

export function translate(value) {
  const text = String(value);
  const core = text.replace(/\s+/g, ' ').trim();
  const hindi = core && lookUp(core);
  return hindi ? text.match(/^\s*/)[0] + hindi + text.match(/\s*$/)[0] : text;
}
