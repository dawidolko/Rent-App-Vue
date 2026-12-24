/* What stays in the browser: saved flats, flats to compare, the theme. Nothing here is sent anywhere. */
import { reactive, ref } from 'vue';
import { flatById } from './building.ts';

function load(key: string): string {
  try { return localStorage.getItem(key) ?? ''; } catch { return ''; }
}
function save(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* A private window without storage: the choice lasts for this page. */ }
}
const SAVED = 'rentapp.saved';
const COMPARED = 'rentapp.compared';
export const COMPARE_LIMIT = 3;
const list = (key: string, most = 99) => [...new Set(load(key).split(','))].filter((id) => flatById(id)).slice(0, most);

/** Empty while the page is drawn on the server and taken over; filled by `readStore` right after. */
export const store = reactive({ saved: [] as string[], compared: [] as string[] });
export const dark = ref(false);

export function readStore() {
  const read = () => { store.saved = list(SAVED); store.compared = list(COMPARED, COMPARE_LIMIT); };
  read();
  dark.value = document.documentElement.dataset.theme === 'dark';
  // Another tab of the site changed the lists.
  addEventListener('storage', read);
}
export function toggleSaved(id: string): boolean {
  const on = !store.saved.includes(id);
  store.saved = on ? [...store.saved, id] : store.saved.filter((item) => item !== id);
  save(SAVED, store.saved.join(','));
  return on;
}
/** Adds or removes a flat; the answer is "full" when three are there already. */
export function toggleCompared(id: string): 'added' | 'removed' | 'full' {
  if (store.compared.includes(id)) { setCompared(store.compared.filter((item) => item !== id)); return 'removed'; }
  if (store.compared.length >= COMPARE_LIMIT) return 'full';
  setCompared([...store.compared, id]);
  return 'added';
}
export function setCompared(ids: string[]) {
  store.compared = ids.filter((id) => flatById(id)).slice(0, COMPARE_LIMIT);
  save(COMPARED, store.compared.join(','));
}
export function toggleTheme() {
  dark.value = !dark.value;
  document.documentElement.dataset.theme = dark.value ? 'dark' : 'light';
  save('rentapp.theme', dark.value ? 'dark' : 'light');
}
