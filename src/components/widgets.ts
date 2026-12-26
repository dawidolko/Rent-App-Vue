/*
 * The shared accessibility panel and support button of the author's sites. They are added after Vue has taken over the page,
 * because their elements would disturb it earlier. On most screens their round buttons are hidden and the header opens the panel.
 * The panel closes itself on a click outside, so it is opened after the present click has ended.
 * returnFocus: Where the round button is hidden, closing the panel gives the focus back to the button in the
 * header.
 */
const SCRIPTS: [src: string, accent: string][] = [['/a11y/a11y-panel.js', '#17633f'], ['/support/support-button.js', '']];

export function addWidgets() {
  for (const [src, accent] of SCRIPTS) {
    if (document.querySelector(`script[src="${src}"]`)) continue;
    const script = Object.assign(document.createElement('script'), { src, async: false });
    if (accent) script.dataset.accent = accent;
    document.body.appendChild(script);
  }
}
export function openAccessibility() {
  const toggle = document.querySelector<HTMLButtonElement>('.a11yp__toggle');
  if (toggle) setTimeout(() => { if (toggle.getAttribute('aria-expanded') !== 'true') toggle.click(); });
}
export function returnFocus() {
  const back = (event: Event) => {
    const closed = event instanceof KeyboardEvent ? event.key === 'Escape' : (event.target as Element).closest?.('.a11yp__close');
    const toggle = document.querySelector<HTMLElement>('.a11yp__toggle');
    if (closed && toggle?.getAttribute('aria-expanded') === 'true' && getComputedStyle(toggle).display === 'none') setTimeout(() => document.querySelector<HTMLElement>('[data-a11y-open]')?.focus());
  };
  document.addEventListener('keydown', back, true);
  document.addEventListener('click', back, true);
}
