// Site menu (UCM-NAV-01): opens the category panel as a modal <dialog>. Without JavaScript, or in a browser without
// <dialog>, the Menu button stays a plain link to the footer directory (#site-directory).
const button = document.getElementById('site-nav-btn');
const dialog = document.getElementById('site-nav');

if (button && dialog && typeof dialog.showModal === 'function') {
  button.setAttribute('role', 'button');
  const wide = window.matchMedia('(min-width: 769px)');

  // Phones (UCM-IMP-02): theme and accent live in the menu. These buttons press the existing header controls,
  // so saving and applying the choice stays in one place (js/v2-nav.js, js/v2-studio.js).
  const root = document.documentElement;
  const syncDisplay = () => {
    const theme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const accent = root.getAttribute('data-accent') || 'crimson';
    for (const b of dialog.querySelectorAll('[data-site-theme]')) b.setAttribute('aria-pressed', String(b.dataset.siteTheme === theme));
    for (const b of dialog.querySelectorAll('[data-site-accent]')) b.setAttribute('aria-pressed', String(b.dataset.siteAccent === accent));
  };
  for (const b of dialog.querySelectorAll('[data-site-theme]')) {
    b.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      if (b.dataset.siteTheme !== current) document.getElementById('theme-toggle-btn')?.click();
      syncDisplay();
    });
  }
  for (const b of dialog.querySelectorAll('[data-site-accent]')) {
    b.addEventListener('click', () => {
      document.querySelector(`.v2-header .accent-dot[data-accent="${b.dataset.siteAccent}"]`)?.click();
      syncDisplay();
    });
  }
  // "Open the studio" on the studio page itself only closes the menu and moves to the studio.
  dialog.querySelector('.site-nav-studio')?.addEventListener('click', (event) => {
    if (document.getElementById('studio')) { event.preventDefault(); dialog.close(); document.getElementById('studio').scrollIntoView(); }
  });

  const open = (event) => {
    event.preventDefault();
    syncDisplay();
    // Desktop: every group open. Phone: groups closed, except the one holding the current page.
    for (const group of dialog.querySelectorAll('details')) {
      group.open = wide.matches || Boolean(group.querySelector('[aria-current="page"]'));
    }
    dialog.showModal();
    button.setAttribute('aria-expanded', 'true');
  };

  button.addEventListener('click', open);
  // The button is a link (for the no-JavaScript fallback), so Space must open it like a button too.
  button.addEventListener('keydown', (event) => { if (event.key === ' ') open(event); });

  dialog.addEventListener('close', () => {
    button.setAttribute('aria-expanded', 'false');
    button.focus();
  });
  dialog.querySelector('.site-nav-close')?.addEventListener('click', () => dialog.close());
  // A click on the dimmed area outside the panel lands on the <dialog> element itself.
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
}
