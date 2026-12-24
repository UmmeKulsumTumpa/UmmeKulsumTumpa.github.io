/**
 * The page's only script outside the islands. Small touches of motion (a parallax effect is planned, #134) belong here.
 *
 * Long lists (components/Expand.astro) open and close without it. It adds two things:
 * - Closing a list removes everything above its button, so the button would jump up and out of sight.
 *   It stays where the reader clicked.
 * - An opened list that scrolls in its own box can be reached with the keyboard (Safari does not do that by itself).
 *
 * The certificate pop-up (components/Certificate.astro) needs no script either, except in older browsers: see below.
 */
for (const button of document.querySelectorAll<HTMLElement>('.expand-button')) {
  button.addEventListener('click', () => {
    const closing = button.parentElement?.hasAttribute('open');
    const before = button.getBoundingClientRect().top;
    // Two frames: the list has been shown or hidden, and laid out, by then.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!closing) return makeScrollable(button);
        window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: 'instant' });
        // Closed with the keyboard, the button may have been below the window already.
        if (button.getBoundingClientRect().top > innerHeight) button.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }),
    );
  });
}

function makeScrollable(button: HTMLElement) {
  const box = button.closest('.expand')?.querySelector<HTMLElement>('.expand-rest-scroll');
  if (!box || box.scrollHeight <= box.clientHeight) return;
  box.tabIndex = 0;
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', button.querySelector('.expand-more')?.textContent ?? '');
}

// No Popover API (Safari before 17, Firefox before 125): "See the certificate" goes to the image itself.
if (!('popover' in HTMLElement.prototype)) {
  for (const button of document.querySelectorAll('[popovertarget]')) {
    const image = document.getElementById(button.getAttribute('popovertarget') ?? '')?.querySelector('img');
    if (image) button.addEventListener('click', () => location.assign(image.src));
  }
}

// Reading: a chosen genre starts with its first book, also when the reader was far down the list before.
const shelf = document.querySelector('.rd-layout');
shelf?.addEventListener('change', () => {
  if (shelf.getBoundingClientRect().top < 0) shelf.scrollIntoView({ block: 'start', behavior: 'instant' });
});

/**
 * Theme button (components/ThemeButton.astro): flips html[data-theme] and remembers the choice.
 * The head script in Base.astro applies it before paint on the next page; dock.css shows the matching icon and name.
 */
document.querySelector('.dock button')?.addEventListener('click', () => {
  const root = document.documentElement;
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch {}
});
