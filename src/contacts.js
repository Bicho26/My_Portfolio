import { contacts } from './data/contacts.js';

// "Contactos" page: one card per network or contact, rendered the first
// time the page is opened.
let rendered = false;

export function renderContacts() {
  if (rendered) return;
  rendered = true;
  const list = document.querySelector('#contacts-list');

  contacts
    .filter((contact) => contact.url)
    .forEach((contact, index) => {
      const item = document.createElement('li');
      item.className = `contact contact--${contact.id}`;
      item.style.setProperty('--i', index);

      const link = document.createElement('a');
      link.className = 'contact-link';
      link.href = contact.url;
      if (!contact.url.startsWith('mailto:')) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      link.innerHTML =
        '<span class="contact-icon" aria-hidden="true"></span>' +
        '<span class="contact-text"><span class="contact-label"></span><span class="contact-value"></span></span>' +
        '<svg class="contact-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg>';
      link.querySelector('.contact-icon').textContent = contact.icon;
      link.querySelector('.contact-label').textContent = contact.label;
      link.querySelector('.contact-value').textContent = contact.value;
      item.append(link);

      if (contact.copy) {
        const copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'contact-copy';
        copy.textContent = 'Copiar';
        copy.setAttribute('aria-label', `Copiar ${contact.label.toLowerCase()}`);
        copy.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(contact.copy);
            copy.textContent = 'Copiado';
          } catch {
            copy.textContent = 'Não foi possível copiar';
          }
          copy.classList.add('is-done');
          setTimeout(() => {
            copy.textContent = 'Copiar';
            copy.classList.remove('is-done');
          }, 1800);
        });
        item.append(copy);
      }

      list.append(item);
    });
}
