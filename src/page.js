import { contact, journey, profile, quantum, thisSite, ui } from './content/site.js';

// The page is written to plain HTML when the site is built, once per language
// (see vite.config.js): it can be read before any script runs, and without one.
const SITE = 'https://bicho26.github.io/My_Portfolio/';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function render(lang) {
  const k = lang === 'en' ? 1 : 0;
  const L = (v) => esc(Array.isArray(v) ? v[k] : v);
  const out = 'target="_blank" rel="noopener"';
  const cv = profile.cv[k];
  const cvLink = (cls) => `<a class="${cls}" href="./${cv.file}" download="${cv.name}">${L(ui.cv)}</a>`;
  const picture = ([base, alt], sizes, cls = '') =>
    `<img ${cls ? `class="${cls}" ` : ''}src="./${base}-640.webp" srcset="./${base}-640.webp 640w, ./${base}-1200.webp 1200w" sizes="${sizes}" width="1200" height="750" loading="lazy" decoding="async" alt="${L(alt)}">`;

  const logos = (list = []) =>
    list.length
      ? `<p class="logos">${list.map(([file, name, url]) => `<a href="${url}" ${out}><img src="./logos/${file}.webp" width="44" height="44" loading="lazy" decoding="async" alt=""><span>${esc(name)}</span></a>`).join('')}</p>`
      : '';
  const grades = (c) =>
    c.grades
      ? `<dl class="grades">${c.grades
          .map((g) => `<div><dt>${L(g[2])}${g[3] ? ` <a href="${esc(g[3])}" ${out}>${L(ui.source)}</a>` : ''}</dt><dd>${g[k]}</dd></div>`)
          .join('')}</dl><p class="scale">${L(c.scale)}</p>`
      : '';
  const chapter = (c, i) =>
    c.brief
      ? `<section class="scene scene--brief" id="${c.shot}" data-shot="${i + 1}"><div class="pin"><h2 class="call">${L(c.title).replace('. ', '.<br>')}</h2></div></section>`
      : `<section class="scene" id="${c.shot}" data-shot="${i + 1}"><div class="pin"><div class="words">
          <p class="when">${L(c.when)}</p>
          <h2>${L(c.title)}</h2>
          <p>${L(c.text)}</p>${grades(c)}${logos(c.logos)}
        </div></div></section>`;

  // 325 findings, one dot each, in the order of their risk.
  const { found } = quantum;
  const columns = 25, gap = 10;
  let n = 0;
  const dots = quantum.levels
    .map(([level]) => {
      let d = '';
      for (let i = 0; i < found[level]; i++, n++) d += `M${(n % columns) * gap + 5} ${Math.floor(n / columns) * gap + 5}h0`;
      return `<path class="dots dots--${level}" d="${d}"/>`;
    })
    .join('');

  const other = k ? 'pt' : 'en';
  const nav = `
    <header class="bar">
      <a class="home" href="#inicio">${profile.name}</a>
      <nav aria-label="${L(ui.menu)}">
        <a class="wide-only" href="#secundario">${L(ui.journey)}</a>
        <a href="#projetos">${L(ui.projects)}</a>
        <a href="#contacto">${L(ui.contact)}</a>
        <a class="lang" href="./${k ? 'index.html' : 'en.html'}" hreflang="${other}" lang="${other}" aria-label="${k ? 'Português' : 'English'}">${other.toUpperCase()}</a>
      </nav>
    </header>`;

  const body = `
    <a class="skip" href="#projetos">${L(ui.skip)}</a>
    <div id="world" aria-hidden="true">
      <picture><source media="(max-aspect-ratio: 95/100)" srcset="./poster-tall.webp"><img src="./poster-wide.webp" alt="" fetchpriority="high"></picture>
    </div>${nav}
    <main>
      <section class="scene scene--first" id="inicio" data-shot="0"><div class="pin"><div class="words">
        <h1>${profile.name}</h1>
        <p class="lead">${L(profile.lead)}</p>
        <p class="actions"><a class="button" href="#projetos">${L(ui.seeProjects)}</a>${cvLink('quiet')}</p>
      </div><p class="cue" aria-hidden="true">${L(ui.scroll)}</p></div></section>
      ${journey.map(chapter).join('\n      ')}

      <section class="night" id="projetos">
        <article class="project">
          <p class="when">${L(quantum.when)}</p>
          <h2>${quantum.title}</h2>
          <p class="lead">${L(quantum.lead)}</p>
          <figure class="found">
            <svg viewBox="0 0 ${columns * gap} ${Math.ceil(found.total / columns) * gap}" aria-hidden="true">${dots}</svg>
            <figcaption>
              <p class="total"><b>${found.total}</b> ${L(quantum.foundText)}</p>
              <ul>${quantum.levels.map(([level, text]) => `<li class="level level--${level}"><b>${found[level]}</b> ${L(text)}</li>`).join('')}</ul>
            </figcaption>
          </figure>
          <div class="made">
            ${picture(quantum.photo, '(max-width: 800px) 92vw, 560px')}
            <div><p>${L(quantum.role)}</p><p><a class="button" href="${quantum.link}" ${out}>${L(quantum.linkText)}</a></p></div>
          </div>
          <ul class="captures">${quantum.shots
            .map((s) => `<li><a href="./${s[0]}-1200.webp" ${out} aria-label="${L(ui.enlarge)}: ${L(s[1])}">${picture([s[0], ''], '(max-width: 800px) 80vw, 370px')}</a><p>${L(s[1])}</p></li>`)
            .join('')}</ul>
        </article>
        <article class="project project--small">
          <h2>${L(thisSite.title)}</h2>
          <div><p>${L(thisSite.text)}</p><p class="tools">${thisSite.tools}</p><p><a class="quiet" href="${thisSite.link}" ${out}>${L(ui.code)}</a></p></div>
        </article>
      </section>

      <section class="scene scene--last" id="contacto" data-shot="${journey.length + 1}"><div class="pin"><div class="words">
        <img class="portrait" src="./${profile.photo.small}" srcset="./${profile.photo.small} 192w, ./${profile.photo.large} 384w" sizes="88px" width="88" height="88" loading="lazy" decoding="async" alt="${L(profile.photoAlt)}">
        <h2>${L(contact.title)}</h2>
        <p>${L(contact.text)}</p>
        <p><a class="mail" href="mailto:${contact.email}">${contact.email}</a></p>
        <p class="actions">${contact.links.map(([name, url]) => `<a class="quiet" href="${url}" ${out}>${name}</a>`).join('')}${cvLink('quiet')}</p>
      </div></div></section>
    </main>`;

  const page = k ? 'en.html' : '';
  const head = `
    <title>${L(profile.title)}</title>
    <meta name="description" content="${L(profile.description)}">
    <link rel="canonical" href="${SITE}${page}">
    <link rel="alternate" hreflang="pt" href="${SITE}">
    <link rel="alternate" hreflang="en" href="${SITE}en.html">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${SITE}${page}">
    <meta property="og:title" content="${L(profile.title)}">
    <meta property="og:description" content="${L(profile.description)}">
    <meta property="og:image" content="${SITE}og.jpg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:locale" content="${k ? 'en_GB' : 'pt_PT'}">
    <meta name="twitter:card" content="summary_large_image">`;
  return { head, body };
}
