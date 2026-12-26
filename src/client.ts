/* Takes over the page drawn during the build. Only the code of this page and the texts of its language are loaded.
   redraw: The host has one 404 page for the whole site and it is in English. Under /pl/ it is drawn again in
   Polish.
   body: The text of a guide is long and does not change, so it is read from the page instead of being sent a
   second time. */
import { createApp, createSSRApp, type Component } from 'vue';
import App from './App.vue';
import { addWidgets, returnFocus } from './components/widgets.ts';
import type { Locale, View } from './lib/routes.ts';
import { readStore } from './lib/store.ts';
import './styles/index.css';

const PAGES: Record<View['page'], () => Promise<{ default: Component }>> = {
  home: () => import('./pages/HomePage.vue'),
  flats: () => import('./pages/FlatsPage.vue'),
  flat: () => import('./pages/FlatPage.vue'),
  compare: () => import('./pages/ComparePage.vue'),
  saved: () => import('./pages/SavedPage.vue'),
  loan: () => import('./pages/LoanPage.vue'),
  guides: () => import('./pages/GuidesPage.vue'),
  guide: () => import('./pages/GuidePage.vue'),
  about: () => import('./pages/AboutPage.vue'),
  missing: () => import('./pages/MissingPage.vue'),
};
const page = JSON.parse(document.getElementById('page-data')!.textContent!) as { locale: Locale; view: View };
const { view } = page;
const redraw = view.page === 'missing' && location.pathname.startsWith('/pl/');
const locale: Locale = redraw ? 'pl' : page.locale;
const [{ default: content }, text] = await Promise.all([PAGES[view.page](), locale === 'pl' ? import('./content/pl.ts').then((file) => file.pl) : import('./content/en.ts').then((file) => file.en)]);
const body = document.getElementById('guide-body')?.innerHTML ?? '';

if (redraw) {
  document.documentElement.lang = 'pl';
  document.title = `${text.missing.title} | Rent App`;
}
(redraw ? createApp : createSSRApp)(App, { page: { locale, view, text }, content, body }).mount('#app');
readStore();
returnFocus();
if ('requestIdleCallback' in window) requestIdleCallback(addWidgets); else setTimeout(addWidgets, 200);
