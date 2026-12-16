// All of the site's client-side behaviour lives here. Every feature is an
// enhancement: with JavaScript off, the page still shows all of its content.

const root = document.documentElement;

// --- Which nav link is current ---------------------------------------------

const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.site-nav a[href^="/#"]'));

const onScroll = () => {
  if (scrollY < 240) navLinks.forEach((link) => link.removeAttribute('aria-current'));
};

let scrollQueued = false;
addEventListener(
  'scroll',
  () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      onScroll();
    });
  },
  { passive: true },
);
onScroll();

if ('IntersectionObserver' in window && location.pathname === '/') {
  const sections = new Map<Element, HTMLAnchorElement>();
  for (const link of navLinks) {
    const section = document.getElementById(new URL(link.href).hash.slice(1));
    if (section) sections.set(section, link);
  }
  const spy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || scrollY < 240) continue;
        navLinks.forEach((link) => link.removeAttribute('aria-current'));
        sections.get(entry.target)?.setAttribute('aria-current', 'true');
      }
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );
  sections.forEach((_, section) => spy.observe(section));
}

// --- Filter the projects by type -------------------------------------------

const filterBar = document.querySelector<HTMLElement>('[data-filters]');
if (filterBar) {
  filterBar.hidden = false;
  const items = document.querySelectorAll<HTMLElement>('[data-project]');
  const groups = document.querySelectorAll<HTMLElement>('[data-group]');
  const status = document.querySelector<HTMLElement>('[data-filter-status]');
  filterBar.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button[data-filter]');
    if (!button) return;
    const wanted = button.dataset.filter;
    filterBar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    let count = 0;
    items.forEach((item) => {
      const show = wanted === 'all' || item.dataset.type === wanted;
      item.hidden = !show;
      if (!show) return;
      count++;
    });
    // Hide a whole section (like "More work") when the filter leaves nothing in it.
    groups.forEach((group) => (group.hidden = !group.querySelector('[data-project]:not([hidden])')));
    if (status) status.textContent = `Showing ${count} ${count === 1 ? 'project' : 'projects'}`;
  });
}

// --- Switch the highlighted option in a case-study comparison ---------------

document.querySelectorAll<HTMLElement>('[data-compare]').forEach((compare) => {
  const switcher = compare.querySelector<HTMLElement>('[data-compare-switch]');
  const value = compare.querySelector<HTMLElement>('[data-compare-value]');
  const label = compare.querySelector<HTMLElement>('[data-compare-label]');
  if (!switcher || !value || !label) return;
  switcher.hidden = false;
  switcher.addEventListener('change', (event) => {
    const input = event.target as HTMLInputElement;
    if (input.type !== 'radio') return;
    compare.querySelectorAll<HTMLElement>('[data-option]').forEach((el) => {
      const on = el.dataset.option === input.value;
      el.classList.toggle('is-selected', on);
      if (on && el.dataset.value) {
        value.textContent = el.dataset.value;
        label.textContent = el.dataset.label ?? '';
      }
    });
  });
});

// --- Highlight the current section in a case study's contents list ----------

const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.toc a[href^="#"]'));
if (tocLinks.length && 'IntersectionObserver' in window) {
  const headings = new Map<Element, HTMLAnchorElement>();
  for (const link of tocLinks) {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (heading) headings.set(heading, link);
  }
  const tocSpy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        tocLinks.forEach((link) => link.removeAttribute('aria-current'));
        headings.get(entry.target)?.setAttribute('aria-current', 'true');
      }
    },
    { rootMargin: '-15% 0px -75% 0px' },
  );
  headings.forEach((_, heading) => tocSpy.observe(heading));
}

// --- Copy the email address ------------------------------------------------

const copyButton = document.querySelector<HTMLButtonElement>('[data-copy]');
const copyStatus = document.querySelector<HTMLElement>('[data-copy-status]');
if (copyButton && copyStatus && navigator.clipboard) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', () =>
    navigator.clipboard.writeText(copyButton.dataset.copy ?? '').then(
      () => (copyStatus.textContent = 'Email copied'),
      () => (copyStatus.textContent = 'Couldn’t copy. Select the address instead.'),
    ),
  );
}

// --- Local time in the footer ----------------------------------------------

const clock = document.querySelector<HTMLElement>('[data-clock]');
if (clock) {
  try {
    const format = new Intl.DateTimeFormat('en-CA', { hour: 'numeric', minute: '2-digit', timeZone: clock.dataset.tz });
    const tick = () => (clock.textContent = `${clock.dataset.city} ${format.format(new Date())}`);
    tick();
    clock.hidden = false;
    setInterval(tick, 20000);
  } catch {
    // An unknown time zone just leaves the clock hidden.
  }
}

// --- Scrollable tables: reachable by keyboard -------------------------------
// A table wider than its column scrolls sideways. Each Markdown table gets a wrapper
// that scrolls, so the table keeps its own semantics; while a wrapper overflows it is
// a named focus stop, so keyboard users can scroll it with the arrow keys.

for (const table of Array.from(document.querySelectorAll<HTMLTableElement>('.prose table'))) {
  const wrap = document.createElement('div');
  wrap.className = 'table-scroll';
  table.replaceWith(wrap);
  wrap.append(table);
}

const regions = Array.from(document.querySelectorAll<HTMLElement>('.table-scroll, .compare-table-wrap'));
const markScrollable = () => {
  for (const el of regions) {
    if (el.scrollWidth > el.clientWidth + 1) {
      el.tabIndex = 0;
      el.setAttribute('role', 'region');
      el.setAttribute('aria-label', 'Table, scrolls sideways');
    } else {
      el.removeAttribute('tabindex');
      el.removeAttribute('role');
      el.removeAttribute('aria-label');
    }
  }
};
if (regions.length) {
  markScrollable();
  addEventListener('resize', markScrollable, { passive: true });
}
