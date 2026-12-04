/* Portfolio app: renders data/*.json into index.html.
   No build step. Serve the folder over HTTP (GitHub Pages, or `python3 -m http.server`). */
{
  const S = { site: null, active: [] };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const getJSON = async (u) => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
  const fmtMonth = (ym) => new Date(ym + '-15T12:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  const ghUrl = (repo) => 'https://github.com/' + S.site.github + '/' + repo;
  const email = () => S.site.links.emailReversed.split('').reverse().join('');
  /* Page → companion. The companion bundle listens on document; nothing here depends on it. */
  const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const tell = (name, detail) => document.dispatchEvent(new CustomEvent('site:' + name, { detail }));

  /* ---------- intro, about, freelance ---------- */
  function renderIntro() {
    const s = S.site, f = s.freelance;
    $('headline').textContent = s.hero.headline;
    $('intro').textContent = s.hero.lead;
    $('about-text').innerHTML = s.about.map((p) => `<p>${esc(p)}</p>`).join('');
    $('interests').innerHTML = s.interests.map((i) => `<li>${esc(i)}</li>`).join('');
    $('freelance-intro').textContent = f.intro;
    $('options').innerHTML = f.options.map((o) => `<li>
      <span class="label">No. ${esc(o.tag)}</span><h3>${esc(o.title)}</h3><p>${esc(o.body)}</p>
      <a href="#contact" data-topic="${esc(o.topic)}">Ask about this →</a></li>`).join('');
    $('tools').innerHTML = f.tools.map((t) => `<code>${esc(t)}</code>`).join(' ');
  }

  /* ---------- work ---------- */
  function renderWork() {
    $('now').innerHTML = S.active.map((p) => `<li id="proj-${esc(p.id)}">
      <a href="${esc(ghUrl(p.repo))}" target="_blank" rel="noopener noreferrer"><h3>${esc(p.name)}</h3></a>
      <p>${esc(p.blurb)}</p>
      <p class="meta">${esc(p.stack.join(' · '))} — since ${esc(fmtMonth(p.started))} · <a href="${esc(ghUrl(p.repo))}" target="_blank" rel="noopener noreferrer">code</a>${p.demo ? ` · <a href="${esc(p.demo)}" target="_blank" rel="noopener noreferrer">live demo</a>` : ''}</p>
    </li>`).join('');
  }

  /* ---------- contact ---------- */
  function setTopic(id) {
    const t = S.site.topics.find((x) => x.id === id) || S.site.topics[0];
    const r = document.querySelector(`#topics input[value="${t.id}"]`);
    if (r) r.checked = true;
    $('f-msg').placeholder = t.hint;
  }

  function renderContact() {
    const L = S.site.links, items = [];
    items.push(`<li><button type="button" id="reveal">Email<small>Select to show the address</small></button></li>`);
    items.push(`<li><a href="${esc(L.linkedin)}" rel="me">LinkedIn<small>${esc(L.linkedin.replace(/^https?:\/\/(www\.)?/, ''))}</small></a></li>`);
    const d = L.discord || {};
    if (d.userId) items.push(`<li><a href="https://discord.com/users/${esc(d.userId)}">Discord<small>${esc(d.username || 'Open profile')}</small></a></li>`);
    else if (d.username) items.push(`<li><button type="button" id="discord">Discord<small>${esc(d.username)}. Select to copy</small></button></li>`);
    items.push(`<li><a href="${esc(L.github)}" rel="me">GitHub<small>${esc(L.github.replace(/^https?:\/\//, ''))}</small></a></li>`);
    $('links').innerHTML = items.join('');
    $('reveal').addEventListener('click', (e) => {
      const a = email();
      e.currentTarget.parentElement.innerHTML = `<a href="mailto:${esc(a)}">Email<small>${esc(a)}</small></a>`;
    }, { once: true });
    const db = $('discord');
    if (db) db.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(d.username); db.querySelector('small').textContent = 'Copied ' + d.username; }
      catch (e) { db.querySelector('small').textContent = d.username; }
    });

    $('topics').innerHTML = S.site.topics.map((t) => `<label><input type="radio" name="topic" value="${esc(t.id)}"><span>${esc(t.label)}</span></label>`).join('');
    $('topics').addEventListener('change', (e) => { setTopic(e.target.value); tell('topic', { id: e.target.value }); });
    setTopic(S.site.topics[0].id);
    document.addEventListener('click', (e) => { const a = e.target.closest('[data-topic]'); if (a) { setTopic(a.dataset.topic); tell('topic', { id: a.dataset.topic, from: 'link' }); } });
    /* A companion can hand over a draft (topic + text); land the visitor on the form with it filled in. */
    document.addEventListener('site:draft', (e) => {
      const d = e.detail || {};
      const msg = $('f-msg');
      // Never clobber what the visitor already wrote: append, and keep a topic they picked.
      if (d.topic && !msg.value.trim()) setTopic(d.topic);
      if (d.message) msg.value = msg.value.trim() ? msg.value.trimEnd() + '\n\n' + d.message : d.message;
      $('contact').scrollIntoView({ behavior: smooth() });
      setTimeout(() => (d.message ? $('f-name') : $('f-msg')).focus({ preventScroll: true }), 650);
    });

    const form = $('form'), note = $('f-note'), btn = $('f-send');
    /* Keep an unsent draft in this browser so a reload or a later visit doesn't lose it. */
    const DRAFT = 'ashrithhc.github.io.draft';
    const saveDraft = () => {
      const d = Object.fromEntries(new FormData(form)); delete d._gotcha;
      try { d.message.trim() ? localStorage.setItem(DRAFT, JSON.stringify(d)) : localStorage.removeItem(DRAFT); } catch (e) { /* storage blocked */ }
    };
    const clearDraft = () => { try { localStorage.removeItem(DRAFT); } catch (e) { /* storage blocked */ } };
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT) || 'null');
      if (d && d.message) {
        setTopic(d.topic); $('f-name').value = d.name || ''; $('f-email').value = d.email || ''; $('f-msg').value = d.message;
        S.restored = true;
      }
    } catch (e) { /* ignore a bad or blocked draft */ }
    form.addEventListener('input', saveDraft);
    form.addEventListener('change', saveDraft);
    document.addEventListener('site:draft', () => setTimeout(saveDraft, 0));
    const say = (t, err) => { note.textContent = t; note.classList.toggle('err', !!err); };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      if (data._gotcha) { form.reset(); say('Thanks!'); return; }
      if (!data.name.trim() || !data.message.trim()) { say('Please add your name and a short message.', true); tell('contact', { state: 'invalid' }); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { say('Please enter an email address I can reply to.', true); tell('contact', { state: 'invalid' }); return; }
      const topic = (S.site.topics.find((t) => t.id === data.topic) || {}).label || 'Hello';
      const subject = `${topic}: ${data.name}`;
      if (!S.site.formspreeId) {
        const body = `${data.message}\n\n${data.name} <${data.email}>`;
        window.location.href = `mailto:${email()}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        say('Your email app should open with the message filled in. Just press send.');
        clearDraft();
        tell('contact', { state: 'mailto' });
        return;
      }
      btn.disabled = true; say('Sending…');
      try {
        const sending = fetch('https://formspree.io/f/' + encodeURIComponent(S.site.formspreeId), {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ topic, name: data.name, email: data.email, message: data.message, _subject: subject }),
        }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r; });
        tell('contact', { state: 'sending', promise: sending });
        await sending;
        form.reset(); clearDraft(); setTopic(S.site.topics[0].id);
        say(`Thanks, ${data.name.split(' ')[0]}! Your message reached me, and I'll get back to you by email.`);
        tell('contact', { state: 'sent', name: data.name.split(' ')[0] });
      } catch (err) {
        say("Sorry, that didn't go through. Please try again, or email me directly.", true);
        tell('contact', { state: 'failed' });
      } finally { btn.disabled = false; }
    });
  }

  async function boot() {
    $('year').textContent = new Date().getFullYear();
    try {
      const [site, proj] = await Promise.all([getJSON('data/site.json'), getJSON('data/projects.json')]);
      S.site = site; S.active = proj.now.filter((p) => p.status === 'Active');
      window.__SITE_EMAIL_REVERSED__ = site.links.emailReversed;
      window.__SITE__ = site; window.__SITE_PROJECTS__ = S.active;
    } catch (e) {
      $('intro').textContent = 'This page could not load its data. If you opened it as a file, serve the folder over HTTP instead.';
      return;
    }
    renderIntro(); renderWork(); renderContact();
    /* Desk rail is in the static form markup; companion mounts after the page data is ready. */
    document.documentElement.dataset.siteReady = '1';
    tell('ready', { restored: !!S.restored });
    const id = location.hash.slice(1), el = id && document.getElementById(id);
    if (el) el.scrollIntoView();
  }

  boot();
}
