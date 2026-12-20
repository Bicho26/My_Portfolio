// Welcome screen: closes on click, Enter, Escape or Space, and is shown once
// per visit. It is plain HTML/CSS in index.html, so it appears instantly;
// meanwhile the 3D world loads behind it.
export function setupIntro({ onClose } = {}) {
  const intro = document.querySelector('#intro');
  const root = document.documentElement;
  if (!intro || root.classList.contains('intro-seen')) {
    root.classList.remove('intro-open');
    intro?.remove();
    onClose?.();
    return;
  }

  const previousFocus = document.activeElement;
  intro.querySelector('.intro-start').focus({ preventScroll: true });

  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    try {
      sessionStorage.setItem('intro-seen', '1');
    } catch {}
    intro.classList.add('is-leaving');
    root.classList.remove('intro-open');
    document.removeEventListener('keydown', onKey, true);
    setTimeout(() => intro.remove(), 800);
    if (previousFocus && previousFocus !== document.body) previousFocus.focus?.();
    onClose?.();
  }

  function onKey(event) {
    // The language and night buttons stay usable from the keyboard.
    if (event.target.closest?.('.lang-menu, .theme-menu')) return;
    if (['Escape', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      close();
    }
    // Keep other keys (like WASD) from steering the boat behind the intro.
    event.stopPropagation();
  }

  intro.addEventListener('click', close);
  document.addEventListener('keydown', onKey, true);
}
