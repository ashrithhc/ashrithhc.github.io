/* Portfolio app: renders data/*.json into index.html.
   No build step. Serve the folder over HTTP (GitHub Pages, or `python3 -m http.server`). */
{
  const S = { site: null, proj: null, sel: 'c:nyaya' };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const getJSON = async (u) => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
  const fmtMonth = (ym) => new Date(ym + '-15T12:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  const ghUrl = (repo) => 'https://github.com/' + S.site.github + '/' + repo;
  const email = () => S.site.links.emailReversed.split('').reverse().join('');

  /* ---------- hero ---------- */
  function renderHero() {
    const s = S.site;
    $('summary').textContent = s.summary;
    $('facts').innerHTML = s.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('');
  }

  /* ---------- transit map ---------- */
  function layout(W, H) {
    const car = S.site.career;
    const onCareer = new Set(car.map((c) => c.id));
    const feat = S.active.filter((p) => !onCareer.has(p.id));
    const st = [], lines = [];

    if (W >= 700) {
      const mx = 36, ux = (W - 2 * mx) / (car.length - 1), y0 = 104, yDn = H - 62;
      const cx = (i) => mx + i * ux;
      const x0 = cx(0), xn = cx(car.length - 1);
      const dd = yDn - y0, sp = Math.min(170, (xn - dd - mx) / Math.max(1, feat.length));
      const xs = feat.map((_, j) => xn - dd - sp * (j + 0.5));
      if (feat.length) lines.push({ c: 'var(--pink)', w: 8, pts: [[xn, y0], [xn - dd, yDn], [xs[xs.length - 1] - sp * 0.35, yDn]] });
      feat.forEach((p, j) => st.push({ k: 'p:' + p.id, x: xs[j], y: yDn, c: 'var(--pink)', label: p.name, lab: j % 2 ? 'above' : 'below' }));
      lines.push({ c: 'var(--sky)', w: 8, pts: [[x0, y0], [xn, y0]] });
      car.forEach((c, i) => st.push({ k: 'c:' + c.id, x: cx(i), y: y0, c: 'var(--sky)', label: c.short, sub: c.when, lab: i === car.length - 1 ? 'aboveSub' : 'below', big: i === car.length - 1 }));
    } else {
      const cx = 30, top = 26, n = car.length + feat.length, uy = (H - 2 * top) / (n - 1);
      const y = (i) => top + i * uy;
      const yn = y(car.length - 1);
      if (feat.length) lines.push({ c: 'var(--pink)', w: 8, pts: [[cx, yn], [cx, y(n - 1)]] });
      feat.forEach((p, j) => st.push({ k: 'p:' + p.id, x: cx, y: y(car.length + j), c: 'var(--pink)', label: p.name, sub: p.stack[0], lab: 'right' }));
      lines.push({ c: 'var(--sky)', w: 8, pts: [[cx, y(0)], [cx, yn]] });
      car.forEach((c, i) => st.push({ k: 'c:' + c.id, x: cx, y: y(i), c: 'var(--sky)', label: c.short, sub: c.when, lab: 'right', big: i === car.length - 1 }));
    }
    return { st, lines };
  }

  function label(s) {
    const n = (x, y, t, extra = '') => `<text class="n" x="${x}" y="${y}" fill="var(--soft)" font-size="15" font-weight="600" ${extra}>${esc(t)}</text>`;
    const sub = (x, y, t, extra = '') => t ? `<text x="${x}" y="${y}" fill="var(--dim)" font-size="13" ${extra}>${esc(t)}</text>` : '';
    switch (s.lab) {
      case 'below': return n(s.x, s.y + 32, s.label, 'text-anchor="middle"') + sub(s.x, s.y + 50, s.sub, 'text-anchor="middle"');
      case 'aboveSub': return n(s.x, s.y - 40, s.label, 'text-anchor="middle"') + sub(s.x, s.y - 22, s.sub, 'text-anchor="middle"');
      case 'above': return n(s.x, s.y - 20, s.label, 'text-anchor="middle"');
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
      lines.map((l) => `<path d="${path(l.pts)}" stroke="${l.c}" stroke-width="${l.w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('') +
      st.map((s) => {
        const r = s.r || (s.big ? 10 : 8);
        const fill = s.big ? 'var(--white)' : 'var(--navy)';
        return `<g class="stn${s.k === S.sel ? ' on' : ''}" data-k="${esc(s.k)}" tabindex="0" role="button" aria-label="${esc(s.label + (s.sub ? ', ' + s.sub : ''))}">` +
          `<title>${esc(s.label)}</title><circle cx="${s.x}" cy="${s.y}" r="${r}" fill="${fill}" stroke="${s.c}" stroke-width="4"/>${label(s)}</g>`;
      }).join('');
  }

  function renderStop(k) {
    S.sel = k;
    const [kind, id] = [k.slice(0, 1), k.slice(2)];
    const el = $('stop');
    let html = '', color = 'var(--sky)';
    if (kind === 'c') {
      const c = S.site.career.find((x) => x.id === id); if (!c) return;
      html = `<p class="when">${esc(c.when)} · ${esc(c.place)}</p><h3>${esc(c.org)}</h3><p class="role">${esc(c.role)}</p>` +
        `<ul>${c.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`;
    } else if (kind === 'p') {
      const p = S.active.find((x) => x.id === id); if (!p) return;
      color = 'var(--pink)';
      html = `<p class="when">Started ${esc(fmtMonth(p.started))} · ${esc(p.status)}</p><h3>${esc(p.name)}</h3><p class="role">${esc(p.stack.join(' · '))}</p><p>${esc(p.blurb)}</p>` +
        `<a class="more" href="#proj-${esc(p.id)}">See the project card</a>`;
    }
    el.style.setProperty('--c', color);
    el.innerHTML = html;
    document.querySelectorAll('#net .stn').forEach((g) => g.classList.toggle('on', g.dataset.k === k));
  }

  function wireMap() {
    const svg = $('net');
    const pick = (e) => { const g = e.target.closest('.stn'); if (g) renderStop(g.dataset.k); };
    svg.addEventListener('click', pick);
    svg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
    const ro = new ResizeObserver(drawMap);
    ro.observe(svg);
  }

  /* ---------- projects ---------- */
  function renderProjects() {
    const now = S.active;
    $('now-count').textContent = `${now.length} active projects.`;
    $('now').innerHTML = now.map((p) => `<li class="card" id="proj-${esc(p.id)}">
      <h3>${esc(p.name)} <span class="chip ${esc(p.status.replace(/\s/g, ''))}">${esc(p.status)}</span></h3>
      <p>${esc(p.blurb)}</p>
      <div class="meta"><span>${esc(p.stack.join(' · '))}</span><span>Since ${esc(fmtMonth(p.started))}</span>
        ${p.private ? '<span>Private repo</span>' : `<a href="${esc(ghUrl(p.repo))}">Repo</a>`}</div>
    </li>`).join('');
  }

  /* ---------- contact ---------- */
  function renderContact() {
    const L = S.site.links, items = [];
    items.push(`<li style="--c:var(--pink)"><button type="button" id="reveal">Email<small>Select to show the address</small></button></li>`);
    items.push(`<li><a href="${esc(L.linkedin)}" rel="me">LinkedIn<small>${esc(L.linkedin.replace(/^https?:\/\/(www\.)?/, ''))}</small></a></li>`);
    items.push(`<li style="--c:var(--green)"><a href="${esc(L.github)}" rel="me">GitHub<small>${esc(L.github.replace(/^https?:\/\//, ''))}</small></a></li>`);
    const d = L.discord || {};
    if (d.userId) items.push(`<li><a href="https://discord.com/users/${esc(d.userId)}">Discord<small>${esc(d.username || 'Open profile')}</small></a></li>`);
    else if (d.username) items.push(`<li><button type="button" id="discord">Discord<small>${esc(d.username)}. Select to copy</small></button></li>`);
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

    const form = $('form'), note = $('f-note'), btn = $('f-send');
    const say = (t, err) => { note.textContent = t; note.classList.toggle('err', !!err); };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      if (data._gotcha) { form.reset(); say('Thanks.'); return; }
      if (!data.name.trim() || !data.message.trim()) { say('Please add your name and a message.', true); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { say('Please enter an email address I can reply to.', true); return; }
      if (!S.site.formspreeId) {
        const body = `${data.message}\n\n${data.name} <${data.email}>`;
        window.location.href = `mailto:${email()}?subject=${encodeURIComponent('Hello from ' + data.name)}&body=${encodeURIComponent(body)}`;
        say('Your email app should open with the message filled in.');
        return;
      }
      btn.disabled = true; say('Sending…');
      try {
        const r = await fetch('https://formspree.io/f/' + encodeURIComponent(S.site.formspreeId), {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: data.name, email: data.email, message: data.message, _subject: 'Portfolio message from ' + data.name }),
        });
        if (!r.ok) throw new Error(String(r.status));
        form.reset(); say("Thanks. Your message has been sent and I'll reply by email.");
      } catch (err) {
        say("The message didn't send. Try again, or use the email link.", true);
      } finally { btn.disabled = false; }
    });
  }

  /* ---------- routing ---------- */
  function route() {
    const id = location.hash.slice(1);
    const el = id && document.getElementById(id);
    if (el) el.scrollIntoView();
  }

  async function boot() {
    $('year').textContent = new Date().getFullYear();
    try {
      const [site, proj] = await Promise.all([getJSON('data/site.json'), getJSON('data/projects.json')]);
      S.site = site; S.proj = proj; S.active = proj.now.filter((p) => p.status === 'Active');
    } catch (e) {
      $('summary').textContent = 'This page could not load its data. If you opened it as a file, serve the folder over HTTP instead.';
      return;
    }
    renderHero(); wireMap(); renderStop(S.sel); renderProjects(); renderContact();
    window.addEventListener('hashchange', route);
    route();
  }

  boot();
}
