import { mountCnsApp } from './App.mjs';

const rootEl = document.getElementById('app');
if (rootEl && window.__CNS_LOCALES__) {
  mountCnsApp(rootEl, window.__CNS_LOCALES__);
}
