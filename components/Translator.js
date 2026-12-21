import { useEffect } from 'react';
import { getLanguage, onLanguage, translate } from '../lib/language';

// Puts Hindi over the text already on the page, and keeps doing so as the page changes.
// The English is remembered on each piece of text, so switching back restores it exactly.
const ATTRIBUTES = ['placeholder', 'title', 'aria-label', 'alt'];
const SKIP = 'script, style, textarea, [data-no-translate]';

function write(node, value) {
  node.hindiOutput = value;
  if (node.nodeValue !== value) node.nodeValue = value;
}

const englishOf = (node) => (node.hindiOutput === undefined || node.nodeValue !== node.hindiOutput ? node.nodeValue : node.english);

// React splits a sentence with a value in it into several pieces, so neighbouring pieces are read together.
function doText(parent, hindi) {
  if (parent.closest(SKIP)) return;
  // A choice keeps its English value, so what is saved does not depend on the language.
  if (parent.tagName === 'OPTION' && (parent.ownValue || !parent.hasAttribute('value'))) {
    const english = [...parent.childNodes].map(englishOf).join('');
    parent.ownValue = true;
    if (parent.getAttribute('value') !== english) parent.setAttribute('value', english);
  }
  let run = [];
  const flush = () => {
    if (!run.length) return;
    for (const node of run) node.english = englishOf(node);
    const english = run.map((node) => node.english).join('');
    const out = hindi ? translate(english) : english;
    run.forEach((node, i) => write(node, out === english ? node.english : i === 0 ? out : ''));
    run = [];
  };
  for (const child of parent.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) run.push(child);
    else flush();
  }
  flush();
}

function doAttributes(element, hindi) {
  if (element.closest('[data-no-translate]')) return;
  for (const name of ATTRIBUTES) {
    const value = element.getAttribute(name);
    if (value === null) continue;
    element.shown ||= {};
    element.original ||= {};
    if (element.shown[name] !== value) element.original[name] = value;
    const out = hindi ? translate(element.original[name]) : element.original[name];
    element.shown[name] = out;
    if (out !== value) element.setAttribute(name, out);
  }
}

function doTree(root, hindi) {
  for (const element of [root, ...root.querySelectorAll('*')]) {
    doAttributes(element, hindi);
    doText(element, hindi);
  }
}

export default function Translator() {
  useEffect(() => {
    let hindi = false;
    const observer = new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.type === 'characterData') { if (change.target.parentElement) doText(change.target.parentElement, hindi); }
        else if (change.type === 'attributes') doAttributes(change.target, hindi);
        else {
          if (change.target.nodeType === Node.ELEMENT_NODE) doText(change.target, hindi);
          change.addedNodes.forEach((node) => { if (node.nodeType === Node.ELEMENT_NODE) doTree(node, hindi); });
        }
      }
    });
    // Browser popups are not part of the page, so their wording is translated on the way in.
    const { confirm, alert } = window;
    window.confirm = (message) => confirm.call(window, hindi ? translate(message) : message);
    window.alert = (message) => alert.call(window, hindi ? translate(message) : message);

    function apply(language) {
      const was = hindi;
      hindi = language === 'hi';
      document.documentElement.lang = language;
      observer.disconnect();
      if (hindi || was) doTree(document.body, hindi);
      if (hindi) observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
    }
    apply(getLanguage());
    const stop = onLanguage(apply);
    return () => { stop(); observer.disconnect(); window.confirm = confirm; window.alert = alert; };
  }, []);
  return null;
}
