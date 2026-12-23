// Welcome screen: who I am, then two ways in (the 3D voyage or the quick 2D
// reading). Shown once per visit. It is plain HTML/CSS in index.html, so it
// appears instantly; meanwhile the 3D world loads behind it.
//
// `onClose(choice)` is called with '3d' or '2d'. Enter and Escape choose
// the first way offered (3D, or 2D on devices without it).
export function setupIntro({ onClose } = {}) {
  const intro = document.querySelector('#intro');
  const root = document.documentElement;
  if (!intro || root.classList.contains('intro-seen')) {
    root.classList.remove('intro-open');
    intro?.remove();
    onClose?.(null);
    return;
  }

  // Everything behind the welcome screen is out of reach of Tab and screen
  // readers until it closes (the language and night buttons stay usable).
  const behind = document.querySelectorAll('.mode-menu, .sub-menu, .world');
  for (const el of behind) el.inert = true;

  const choices = [...intro.querySelectorAll('[data-intro-choice]')];
  const offered = () => choices.filter((button) => button.offsetParent !== null);
  (offered()[0] ?? choices[1])?.focus({ preventScroll: true });

  let closed = false;
  function close(choice) {
    if (closed) return;
    closed = true;
    for (const el of behind) el.inert = false;
    try {
      sessionStorage.setItem('intro-seen', '1');
    } catch {}
    intro.classList.add('is-leaving');
    root.classList.remove('intro-open');
    document.removeEventListener('keydown', onKey, true);
    setTimeout(() => intro.remove(), 800);
    onClose?.(choice);
  }

  function onKey(event) {
    // The language and night buttons stay usable from the keyboard.
    if (event.target.closest?.('.lang-menu, .theme-menu')) return;
    const onChoice = event.target.closest?.('[data-intro-choice]');
    const onLink = event.target.closest?.('a[href]'); // the CV
    if (event.key === 'Escape' || (event.key === 'Enter' && !onChoice && !onLink)) {
      event.preventDefault();
      close(offered()[0]?.dataset.introChoice ?? '2d');
    }
    // Keep other keys (like WASD) from steering the boat behind the intro;
    // Tab, Enter and Space still work on the buttons.
    if (!['Tab', 'Enter', ' '].includes(event.key)) event.stopPropagation();
  }

  intro.addEventListener('click', (event) => {
    const button = event.target.closest('[data-intro-choice]');
    if (button) close(button.dataset.introChoice);
  });
  document.addEventListener('keydown', onKey, true);
}
