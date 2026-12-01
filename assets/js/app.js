/* Portfolio app: renders data/*.json into index.html.
   No build step. Serve the folder over HTTP (GitHub Pages, or `python3 -m http.server`). */
{
  const S = { site: null, active: [], sel: 'c:nyaya' };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const getJSON = async (u) => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
  const fmtMonth = (ym) => new Date(ym + '-15T12:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  const ghUrl = (repo) => 'https://github.com/' + S.site.github + '/' + repo;
  const email = () => S.site.links.emailReversed.split('').reverse().join('');
  /* Page → companion crew. The crew bundle listens on document; nothing here depends on it. */
  const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const tell = (name, detail) => document.dispatchEvent(new CustomEvent('site:' + name, { detail }));

  function engagementHref(a) {
    if (a.channel === 'email') {
      const topic = a.topic && S.site.topics.find((t) => t.id === a.topic);
      const q = topic ? `?subject=${encodeURIComponent(topic.label)}` : '';
      return `mailto:${email()}${q}`;
    }
    if (a.channel === 'linkedin') return S.site.links.linkedin;
    return a.href || '#contact';
  }

  /* ---------- hero, services, about ---------- */
  function renderIntro() {
    const s = S.site;
    const welcome = $('welcome'), overview = $('overview');
    if (welcome) welcome.textContent = s.hero.welcome || '';
    if (overview) overview.textContent = s.hero.overview || '';
    $('headline').textContent = s.hero.headline;
    $('intro').textContent = s.hero.lead || s.hero.intro || '';
    $('previously').innerHTML = s.hero.previously.map((p) => `<b>${esc(p)}</b>`).join(' · ');
    const list = s.engagements || s.audiences || [];
    $('engagements').innerHTML = list.map((a) => {
      const href = engagementHref(a);
      const ext = a.channel === 'linkedin' ? ' rel="me" target="_blank"' : '';
      const topicAttr = a.topic && a.channel !== 'email' ? ` data-topic="${esc(a.topic)}"` : '';
      return `<li style="--c:${esc(a.c)}">
      <h2>${esc(a.title)}</h2><p>${esc(a.what)}</p>
      <a href="${esc(href)}"${ext}${topicAttr}>${esc(a.cta)} →</a></li>`;
    }).join('');
    $('process').innerHTML = s.process.map((p, i) => `<li><span class="cp-rail cp-rail-card" id="rail-step-${i}" aria-hidden="true"></span><h3>${esc(p.step)}</h3><p>${esc(p.body)}</p></li>`).join('');
    $('service-list').innerHTML = s.services.map((v, i) => `<li style="--c:${esc(v.c)}" data-svc="${i}">
      <span class="cp-rail cp-rail-card" id="rail-svc-${i}" aria-hidden="true"></span><h3>${esc(v.title)}</h3><p>${esc(v.body)}</p><p class="proof">${esc(v.proof)}</p></li>`).join('');
    $('about-text').innerHTML = s.about.map((p) => `<p>${esc(p)}</p>`).join('');
    $('interests').innerHTML = s.interests.map((i) => `<li>${esc(i)}</li>`).join('');
  }

  /* ---------- work ---------- */
  function renderWork() {
    const now = S.active;
    $('now-count').textContent = `${now.length} projects. Select one to open its README on GitHub.`;
    $('now').innerHTML = now.map((p) => `<li class="card" id="proj-${esc(p.id)}">
      <span class="cp-rail cp-rail-card" id="rail-proj-${esc(p.id)}" aria-hidden="true"></span>
      <a class="card-link" href="${esc(ghUrl(p.repo))}" target="_blank" rel="noopener noreferrer">
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.blurb)}</p>
        <div class="meta"><span>${esc(p.stack.join(' · '))}</span><span>Since ${esc(fmtMonth(p.started))}</span>
          <span>GitHub README</span></div>
      </a>
    </li>`).join('');
  }

  /* ---------- résumé ---------- */
  function renderResume() {
    const s = S.site;
    $('jobs').innerHTML = s.career.slice().reverse().map((c) => `<li id="job-${esc(c.id)}">
      <span class="cp-rail cp-rail-card" id="rail-job-${esc(c.id)}" aria-hidden="true"></span>
      <span class="when">${esc(c.when)}</span>
      <div><h3>${esc(c.org)}</h3><p class="role">${esc(c.role)} · ${esc(c.place)}</p>
      <ul>${c.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></div></li>`).join('');
    $('skills').innerHTML = s.skills.map((k) => `<div><dt>${esc(k.group)}</dt><dd>${esc(k.items)}</dd></div>`).join('');
    $('edu').innerHTML = s.education.map((e) => `<li>${esc(e.what)}<small>${esc(e.where)}, ${esc(e.when)}</small></li>`).join('');
  }

  /* ---------- transit map (career only) ---------- */
  function layout(W, H) {
    const car = S.site.career;
    const st = [], lines = [];
    const last = car.length - 1;
    if (W >= 700) {
      const mx = 36, ux = (W - 2 * mx) / last, y0 = 104;
      const cx = (i) => mx + i * ux, x0 = cx(0), xn = cx(last);
      lines.push({ c: 'var(--sky)', pts: [[x0, y0], [xn, y0]] });
      car.forEach((c, i) => st.push({ k: 'c:' + c.id, x: cx(i), y: y0, c: 'var(--sky)', label: c.short, sub: c.when, lab: i === last ? 'aboveSub' : 'below', big: i === last }));
    } else {
      const cx = 30, top = 26, uy = (H - 2 * top) / last;
      const y = (i) => top + i * uy;
      lines.push({ c: 'var(--sky)', pts: [[cx, y(0)], [cx, y(last)]] });
      car.forEach((c, i) => st.push({ k: 'c:' + c.id, x: cx, y: y(i), c: 'var(--sky)', label: c.short, sub: c.when, lab: 'right', big: i === last }));
    }
    return { st, lines };
  }

  function label(s) {
    const n = (x, y, t, extra = '') => `<text class="n" x="${x}" y="${y}" fill="var(--soft)" font-size="15" font-weight="600" ${extra}>${esc(t)}</text>`;
    const sub = (x, y, t, extra = '') => t ? `<text x="${x}" y="${y}" fill="var(--dim)" font-size="13" ${extra}>${esc(t)}</text>` : '';
    const mid = 'text-anchor="middle"';
    switch (s.lab) {
      case 'below': return n(s.x, s.y + 32, s.label, mid) + sub(s.x, s.y + 50, s.sub, mid);
      case 'aboveSub': return n(s.x, s.y - 40, s.label, mid) + sub(s.x, s.y - 22, s.sub, mid);
      case 'above': return n(s.x, s.y - 20, s.label, mid);
      case 'right': return n(s.x + 24, s.y + 1, s.label) + sub(s.x + 24, s.y + 18, s.sub);
      default: return '';
    }
  }

  function drawMap() {
    const svg = $('net'), W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !H || !S.site) return;
    const { st, lines } = layout(W, H);
    const path = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    svg.innerHTML =
      lines.map((l) => `<path d="${path(l.pts)}" stroke="${l.c}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('') +
      st.map((s) => `<g class="stn${s.k === S.sel ? ' on' : ''}" data-k="${esc(s.k)}" tabindex="0" role="button" aria-label="${esc(s.label + (s.sub ? ', ' + s.sub : ''))}">` +
        `<title>${esc(s.label)}</title><circle cx="${s.x}" cy="${s.y}" r="${s.big ? 10 : 8}" fill="${s.big ? 'var(--white)' : 'var(--navy)'}" stroke="${s.c}" stroke-width="4"/>${label(s)}</g>`).join('');
  }

  function select(k, jump) {
    S.sel = k;
    document.querySelectorAll('#net .stn').forEach((g) => g.classList.toggle('on', g.dataset.k === k));
    document.querySelectorAll('.jobs>li.on').forEach((el) => el.classList.remove('on'));
    const el = $('job-' + k.slice(2));
    if (!el) return;
    el.classList.add('on');
    if (jump) {
      el.scrollIntoView({ block: 'nearest', behavior: smooth() });
      tell('station', { id: k.slice(2) });
    }
  }

  function wireMap() {
    const svg = $('net');
    const pick = (e) => { const g = e.target.closest('.stn'); if (g) select(g.dataset.k, true); };
    svg.addEventListener('click', pick);
    svg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
    const ro = new ResizeObserver(drawMap);
    ro.observe(svg);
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
    const resumeLi = $('resume-linkedin');
    if (resumeLi) resumeLi.href = L.linkedin;
    items.push(`<li style="--c:var(--pink)"><button type="button" id="reveal">Email me directly<small>Select to show the address</small></button></li>`);
    items.push(`<li><a href="${esc(L.linkedin)}" rel="me">Connect on LinkedIn<small>${esc(L.linkedin.replace(/^https?:\/\/(www\.)?/, ''))}</small></a></li>`);
    const d = L.discord || {};
    if (d.userId) items.push(`<li style="--c:var(--green)"><a href="https://discord.com/users/${esc(d.userId)}">Say hi on Discord<small>${esc(d.username || 'Open profile')}</small></a></li>`);
    else if (d.username) items.push(`<li style="--c:var(--green)"><button type="button" id="discord">Say hi on Discord<small>${esc(d.username)}. Select to copy</small></button></li>`);
    items.push(`<li style="--c:var(--dim)"><a href="${esc(L.github)}" rel="me">See my code on GitHub<small>${esc(L.github.replace(/^https?:\/\//, ''))}</small></a></li>`);
    $('links').innerHTML = items.join('');
    $('reveal').addEventListener('click', (e) => {
      const a = email();
      e.currentTarget.parentElement.innerHTML = `<a href="mailto:${esc(a)}">Email me directly<small>${esc(a)}</small></a>`;
    }, { once: true });
    const db = $('discord');
    if (db) db.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(d.username); db.querySelector('small').textContent = 'Copied ' + d.username; }
      catch (e) { db.querySelector('small').textContent = d.username; }
    });

    $('topics').innerHTML = S.site.topics.map((t) => `<label><input type="radio" name="topic" value="${esc(t.id)}"><span>${esc(t.label)}</span></label>`).join('');
    $('topics').addEventListener('change', (e) => { setTopic(e.target.value); tell('topic', { id: e.target.value }); });
    setTopic('freelance');
    document.addEventListener('click', (e) => { const a = e.target.closest('[data-topic]'); if (a) setTopic(a.dataset.topic); });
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
    const say = (t, err) => { note.textContent = t; note.classList.toggle('err', !!err); };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      if (data._gotcha) { form.reset(); say('Thanks!'); return; }
      if (!data.name.trim() || !data.message.trim()) { say('Please add your name and a short message.', true); tell('contact', { state: 'invalid' }); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { say('Please enter an email address I can reply to.', true); tell('contact', { state: 'invalid' }); return; }
      const topic = (S.site.topics.find((t) => t.id === data.topic) || {}).label || 'Hello';
      const subject = `${topic}: ${data.name}${data.org ? ' (' + data.org + ')' : ''}`;
      if (!S.site.formspreeId) {
        const body = `${data.message}\n\n${data.name}${data.org ? ', ' + data.org : ''} <${data.email}>`;
        window.location.href = `mailto:${email()}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        say('Your email app should open with the message filled in. Just press send.');
        tell('contact', { state: 'mailto' });
        return;
      }
      btn.disabled = true; say('Sending…');
      try {
        const sending = fetch('https://formspree.io/f/' + encodeURIComponent(S.site.formspreeId), {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ topic, name: data.name, email: data.email, org: data.org, message: data.message, _subject: subject }),
        }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r; });
        tell('contact', { state: 'sending', promise: sending });
        await sending;
        form.reset(); setTopic('freelance');
        say(`Thanks, ${data.name.split(' ')[0]}! Your message reached me, and I'll get back to you by email.`);
        tell('contact', { state: 'sent', name: data.name.split(' ')[0] });
      } catch (err) {
        say("Sorry, that didn't go through. Please try again, or email me directly.", true);
        tell('contact', { state: 'failed' });
      } finally { btn.disabled = false; }
    });
  }

  /* ---------- the page crew (companion legend) ---------- */
  function renderCrew() {
    const crew = S.site.crew || [];
    const el = $('crew');
    if (!el || !crew.length) return;
    el.innerHTML = crew.map((c) => `<li><button type="button" data-crew="${esc(c.id)}">
      <b>${esc(c.name)}</b><span>${esc(c.job)}</span></button></li>`).join('');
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
    renderIntro(); renderWork(); renderResume(); wireMap(); renderContact(); renderCrew();
    select(S.sel, false);
    /* Perches live inside rendered cards, so the crew mounts only after this. */
    document.documentElement.dataset.siteReady = '1';
    tell('ready');
    const id = location.hash.slice(1), el = id && document.getElementById(id);
    if (el) el.scrollIntoView();
  }

  boot();
}
