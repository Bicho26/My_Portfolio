import { contacts, contactsBanner } from './data/contacts.js';
import { t, L } from './i18n.js';

// "Contactos" page: one card per network or contact. Rendered when first
// needed, and again when the language changes.
function renderBanner() {
  const frame = document.querySelector('#contacts-banner');
  const { small, large, focus, alt } = contactsBanner;
  frame.classList.toggle('has-photo', Boolean(small));
  if (!small) return;
  let img = frame.querySelector('img');
  if (!img) {
    // Created the first time the page opens, so a visit that never opens
    // it never downloads it.
    const base = import.meta.env.BASE_URL;
    img = document.createElement('img');
    img.src = base + small;
    if (large) img.srcset = `${base}${small} 800w, ${base}${large} 1440w`;
    img.sizes = '(max-width: 760px) 100vw, 720px';
    img.width = 1440;
    img.height = 810;
    img.decoding = 'async';
    img.style.objectPosition = focus || 'center';
    frame.prepend(img);
  }
  img.alt = L(alt);
}

export function renderContacts() {
  renderBanner();
  const list = document.querySelector('#contacts-list');
  list.replaceChildren();

  contacts
    .filter((contact) => contact.url)
    .forEach((contact, index) => {
      const item = document.createElement('li');
      item.className = `contact contact--${contact.id}`;
      item.style.setProperty('--i', index);

      const link = document.createElement('a');
      link.className = 'contact-link';
      // A file of this site (the CV) is downloaded; anything else opens.
      const file = Boolean(contact.download);
      link.href = file ? import.meta.env.BASE_URL + L(contact.url) : contact.url;
      if (file) link.download = L(contact.download);
      else if (!contact.url.startsWith('mailto:')) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      const arrow = file ? 'M12 4v12M6 11l6 6 6-6M5 20h14' : 'M7 17 17 7M9 7h8v8';
      link.innerHTML =
        '<span class="contact-icon" aria-hidden="true"></span>' +
        '<span class="contact-text"><span class="contact-label"></span><span class="contact-value"></span></span>' +
        `<svg class="contact-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="${arrow}" /></svg>`;
      const icon = link.querySelector('.contact-icon');
      if (contact.image) {
        // The service's own logo on a white tile.
        const img = document.createElement('img');
        img.src = import.meta.env.BASE_URL + contact.image;
        img.alt = '';
        img.width = 36;
        img.height = 36;
        img.decoding = 'async';
        icon.classList.add('contact-icon--image');
        icon.append(img);
      } else if (contact.svg) {
        // Drawn in the site's colour on the same white tile as the logos.
        icon.classList.add('contact-icon--image', 'contact-icon--svg');
        icon.innerHTML = contact.svg;
      } else {
        icon.textContent = contact.icon;
      }
      link.querySelector('.contact-label').textContent = L(contact.label);
      link.querySelector('.contact-value').textContent = L(contact.value);
      item.append(link);

      if (contact.copy) {
        const copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'contact-copy';
        copy.textContent = t('contacts.copy');
        copy.setAttribute('aria-label', `${t('contacts.copy')} ${L(contact.label).toLowerCase()}`);
        copy.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(contact.copy);
            copy.textContent = t('contacts.copied');
          } catch {
            copy.textContent = t('contacts.copyFailed');
          }
          copy.classList.add('is-done');
          setTimeout(() => {
            copy.textContent = t('contacts.copy');
            copy.classList.remove('is-done');
          }, 1800);
        });
        item.append(copy);
      }

      list.append(item);
    });
}
