/**
 * The page's only script outside the islands. Small touches of motion (a parallax effect is planned, #134) belong here.
 *
 * Closing a long list (components/Expand.astro) removes everything above its button, so the button would jump up and
 * out of sight. This keeps it where the reader clicked.
 */
for (const button of document.querySelectorAll<HTMLElement>('.expand-button')) {
  button.addEventListener('click', () => {
    if (!button.parentElement?.hasAttribute('open')) return; // it is opening: the list grows above the button as expected
    const before = button.getBoundingClientRect().top;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: 'instant' })),
    );
  });
}
