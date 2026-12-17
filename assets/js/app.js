/* Ashrith's shelf: renders data/site.json into index.html. Drawings live in art.js.
   No build step. Serve the folder over HTTP (GitHub Pages, or `python3 -m http.server`). */
{
  const KEY = 'ashrithhc.github.io';
  let site = null;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const email = () => site.links.emailReversed.split('').reverse().join('');
  const svg = (name, box) => `<svg viewBox="${box}" aria-hidden="true">${window.SHELF_ART[name] || window.SHELF_ART.box}</svg>`;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* storage blocked */ } },
  };

  /* ---------- lamp ---------- */
  function initLamp() {
    const root = document.documentElement, lamp = $('lamp');
    lamp.innerHTML = svg('lamp', '0 0 150 190');
    const sync = () => {
      const night = root.classList.contains('night');
      lamp.setAttribute('aria-pressed', night);
      document.querySelector('meta[name=theme-color]').content = night ? '#1f1d1a' : '#efe9dd';
    };
    lamp.addEventListener('click', () => {
      store.set(KEY + '.lamp', root.classList.toggle('night') ? 'on' : null);
      sync();
    });
    sync();
  }

  /* ---------- shelf ---------- */
  let picked = null;
  const thing = (id) => $('thing-' + id);

  /* Wide: the note hangs below the shelf on a string. Narrow: it opens under the row it belongs to. */
  function placeNote() {
    const shelf = $('shelf'), note = $('note'), ids = site.shelf.map((t) => t.id), el = thing(picked);
    const cols = getComputedStyle(shelf).gridTemplateColumns.split(' ').length;
    if (cols >= ids.length) {
      if (note.parentNode !== $('note-home')) $('note-home').append(note);
      $('string').style.left = el.offsetLeft + el.offsetWidth / 2 - 1 + 'px';
      return;
    }
    const rowEnd = Math.min(ids.length, (Math.floor(ids.indexOf(picked) / cols) + 1) * cols) - 1;
    if (thing(ids[rowEnd]).nextSibling !== note) thing(ids[rowEnd]).after(note);
  }

  function pick(id, { quiet } = {}) {
    const t = site.shelf.find((x) => x.id === id);
    if (!t) return false;
    picked = id;
    const el = thing(id), before = el.getBoundingClientRect().top;
    for (const x of site.shelf) thing(x.id).setAttribute('aria-pressed', x.id === id);
    $('note').hidden = false;
    $('note').innerHTML = `<h2>${esc(t.title)}</h2><div>${t.body.map((p) => `<p>${esc(p)}</p>`).join('')}
      <p class="go">${t.links.map((l) => (l.href
        ? `<a href="${esc(l.href)}">${esc(l.label)}</a>`
        : `<a href="#contact" data-topic="${esc(l.topic)}" data-message="${esc(l.message)}">${esc(l.label)}</a>`)).join('')}</p></div>`;
    placeNote();
    if (!quiet) $('picked').textContent = t.title;
    // The note may have moved out from above this row; keep what was tapped under the finger.
    const shift = el.getBoundingClientRect().top - before;
    if (!quiet && Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' });
    return true;
  }

  function renderShelf() {
    $('hello').textContent = site.hello;
    $('shelf').innerHTML = site.shelf.map((t) => `<button type="button" class="thing" id="thing-${esc(t.id)}" aria-pressed="false" aria-controls="note">
      ${svg(t.art, '0 0 180 190')}<span class="plank"><span class="tape">${esc(t.label)}</span></span></button>`).join('');
    for (const t of site.shelf) thing(t.id).addEventListener('click', () => pick(t.id));
    pick(site.shelf[0].id, { quiet: true });
    new ResizeObserver(placeNote).observe($('shelf'));
  }

  /* ---------- letter ---------- */
  const topicOf = (id) => site.topics.find((t) => t.id === id) || site.topics[0];
  function setTopic(id) {
    const t = topicOf(id);
    $('f-topic').value = t.id;
    $('f-msg').placeholder = t.hint;
  }

  function renderLinks() {
    const L = site.links, d = L.discord || {};
    $('links').innerHTML = `<button type="button" id="reveal">Email</button>
      <a href="${esc(L.github)}" rel="me">GitHub</a><a href="${esc(L.linkedin)}" rel="me">LinkedIn</a>
      ${d.userId ? `<a href="https://discord.com/users/${esc(d.userId)}">Discord</a>` : d.username ? `<span>Discord: ${esc(d.username)}</span>` : ''}`;
    $('reveal').addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = 'mailto:' + email(); a.textContent = email();
      $('reveal').replaceWith(a); a.focus();
    });
  }

  function initLetter() {
    const form = $('form'), msg = $('f-msg'), note = $('f-note'), btn = $('f-send');
    const say = (t, err) => { note.textContent = t; note.classList.toggle('err', !!err); };
    const DRAFT = KEY + '.draft';
    const saveDraft = () => {
      const d = Object.fromEntries(new FormData(form)); delete d._gotcha;
      store.set(DRAFT, d.message.trim() ? JSON.stringify(d) : null);
    };

    $('f-topic').innerHTML = site.topics.map((t) => `<option value="${esc(t.id)}">${esc(t.label)}</option>`).join('');
    $('f-topic').addEventListener('change', (e) => setTopic(e.target.value));
    setTopic(site.topics[0].id);

    /* Keep an unsent letter in this browser so a reload or a later visit doesn't lose it. */
    try {
      const d = JSON.parse(store.get(DRAFT));
      if (d && d.message) { setTopic(d.topic); $('f-name').value = d.name || ''; $('f-email').value = d.email || ''; msg.value = d.message; }
    } catch { /* ignore a bad draft */ }
    form.addEventListener('input', saveDraft);

    /* A note's link starts a letter about it. It may replace another note's opening words, never the visitor's own. */
    const openers = new Set(site.shelf.flatMap((t) => t.links.map((l) => l.message)).filter(Boolean));
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-topic]');
      if (!a || (msg.value.trim() && !openers.has(msg.value))) return;
      setTopic(a.dataset.topic);
      msg.value = a.dataset.message;
    });

    const clearErrors = () => form.querySelectorAll('[aria-invalid]').forEach((f) => { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); });
    form.addEventListener('input', clearErrors);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors();
      const data = Object.fromEntries(new FormData(form));
      if (data._gotcha) { form.reset(); say('Thanks!'); return; }
      const bad = !data.name.trim() ? ['f-name', 'Add your name so I know who’s writing.']
        : !data.message.trim() ? ['f-msg', 'Add a line about what’s on your mind.']
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ? ['f-email', 'Add an email address I can reply to.'] : null;
      if (bad) {
        const field = $(bad[0]);
        say(bad[1], true);
        field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', 'f-note');
        field.focus();
        return;
      }
      const topic = topicOf(data.topic).subject, subject = `${topic}: ${data.name}`;
      if (!site.formspreeId) {
        const body = `${data.message}\n\n${data.name} <${data.email}>`;
        window.location.href = `mailto:${email()}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        // The draft stays: we can't tell whether an email app opened.
        say('Your email app should open with the letter in it. Press send there.');
        return;
      }
      btn.disabled = true; say('Sending…');
      const first = data.name.trim().split(' ')[0];
      try {
        const r = await fetch('https://formspree.io/f/' + encodeURIComponent(site.formspreeId), {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ topic, name: data.name, email: data.email, message: data.message, _subject: subject }),
        });
        if (!r.ok) throw new Error(String(r.status));
        form.reset(); store.set(DRAFT, null); setTopic(site.topics[0].id);
        say(`Thanks, ${first}. Your letter reached me, and I’ll write back.`);
      } catch {
        say('That didn’t send. Try again, or use the email link below.', true);
      } finally { btn.disabled = false; }
    });
    btn.disabled = false; // off in the HTML, so a letter can't be submitted before this handler exists
  }

  async function boot() {
    initLamp();
    try {
      const r = await fetch('data/site.json', { cache: 'no-cache' });
      if (!r.ok) throw new Error(String(r.status));
      site = await r.json();
    } catch {
      $('hello').textContent = 'The shelf and the letter didn’t load. Refresh the page to try again.';
      return;
    }
    renderShelf(); initLetter(); renderLinks();
    /* Tells Bob (assets/vendor/companion) the page is ready. */
    document.documentElement.dataset.siteReady = '1';
    document.dispatchEvent(new CustomEvent('site:ready'));
    /* ashrithhc.github.io/#nyaya opens with Nyaya picked up. */
    const id = location.hash.slice(1);
    if (id && pick(id)) thing(id).scrollIntoView({ block: 'center' });
    else if (id) $(id)?.scrollIntoView();
  }

  boot();
}
