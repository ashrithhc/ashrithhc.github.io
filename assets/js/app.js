/* Portfolio app: renders data/*.json and posts/*.md into index.html.
   No build step. Serve the folder over HTTP (GitHub Pages, or `python3 -m http.server`). */
{
  const S = { site: null, proj: null, posts: [], sel: 'c:nyaya' };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const getJSON = async (u) => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
  const getText = async (u) => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u + ' ' + r.status); return r.text(); };
  const fmtDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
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
    const feat = S.proj.now.filter((p) => p.featured);
    const oss = S.proj.early.filter((e) => e.onMap).sort((a, b) => a.year - b.year);
    const st = [], lines = [];
    const gi = Math.max(0, car.findIndex((c) => c.id === 'google'));

    if (W >= 700) {
      const mx = 36, ux = (W - 2 * mx) / (car.length - 1), yUp = 118, y0 = 222, yDn = H - 62;
      const cx = (i) => mx + i * ux;
      const x0 = cx(0), xg = cx(gi), xn = cx(car.length - 1);
      const d = Math.min(y0 - yUp, ux * 0.55), a = x0 + d, b = xg - d;
      lines.push({ c: 'var(--green)', w: 6, pts: [[x0, y0], [a, yUp], [b, yUp], [xg, y0]] });
      oss.forEach((o, j) => st.push({ k: 'o:' + o.name, x: a + (b - a) * (j + 0.5) / oss.length, y: yUp, c: 'var(--green)', label: o.short || o.name, lab: 'rot', r: 6 }));
      const dd = yDn - y0, sp = Math.min(170, (xn - dd - mx) / Math.max(1, feat.length));
      const xs = feat.map((_, j) => xn - dd - sp * (j + 0.5));
      if (feat.length) lines.push({ c: 'var(--pink)', w: 8, pts: [[xn, y0], [xn - dd, yDn], [xs[xs.length - 1] - sp * 0.35, yDn]] });
      feat.forEach((p, j) => st.push({ k: 'p:' + p.id, x: xs[j], y: yDn, c: 'var(--pink)', label: p.name, lab: j % 2 ? 'above' : 'below' }));
      lines.push({ c: 'var(--sky)', w: 8, pts: [[x0, y0], [xn, y0]] });
      car.forEach((c, i) => st.push({ k: 'c:' + c.id, x: cx(i), y: y0, c: 'var(--sky)', label: c.short, sub: c.when, lab: i === car.length - 1 ? 'aboveSub' : 'below', big: i === gi || i === car.length - 1 }));
    } else {
      const cx = 46, top = 26, n = car.length + feat.length, uy = (H - 2 * top) / (n - 1);
      const y = (i) => top + i * uy;
      const yg = y(gi), yn = y(car.length - 1), xl = 16;
      lines.push({ c: 'var(--green)', w: 6, pts: [[cx, y(0)], [xl, y(0) + uy * 0.5], [xl, yg - uy * 0.5], [cx, yg]] });
      oss.forEach((o, j) => st.push({ k: 'o:' + o.name, x: xl, y: y(0) + uy * 0.5 + (yg - y(0) - uy) * (j + 0.5) / oss.length, c: 'var(--green)', label: o.short || o.name, lab: 'none', r: 5 }));
      if (feat.length) lines.push({ c: 'var(--pink)', w: 8, pts: [[cx, yn], [cx, y(n - 1)]] });
      feat.forEach((p, j) => st.push({ k: 'p:' + p.id, x: cx, y: y(car.length + j), c: 'var(--pink)', label: p.name, sub: p.stack[0], lab: 'right' }));
      lines.push({ c: 'var(--sky)', w: 8, pts: [[cx, y(0)], [cx, yn]] });
      car.forEach((c, i) => st.push({ k: 'c:' + c.id, x: cx, y: y(i), c: 'var(--sky)', label: c.short, sub: c.when, lab: 'right', big: i === gi || i === car.length - 1 }));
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
      case 'rot': { const x = s.x + 4, y = s.y - 14; return `<text class="n" x="${x}" y="${y}" fill="var(--soft)" font-size="14" transform="rotate(-38 ${x} ${y})">${esc(s.label)}</text>`; }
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
      const p = S.proj.now.find((x) => x.id === id); if (!p) return;
      color = 'var(--pink)';
      html = `<p class="when">Started ${esc(fmtMonth(p.started))} · ${esc(p.status)}</p><h3>${esc(p.name)}</h3><p class="role">${esc(p.stack.join(' · '))}</p><p>${esc(p.blurb)}</p>` +
        (p.post ? `<a class="more" href="#post/${esc(p.post)}">Read the write-up</a>` : `<a class="more" href="#projects">See every project</a>`);
    } else {
      const o = S.proj.early.find((x) => x.name === id); if (!o) return;
      color = 'var(--green)';
      html = `<p class="when">${esc(o.year)} · ${esc(o.lang)}</p><h3>${esc(o.short || o.name)}</h3><p>${esc(o.blurb)}</p><a class="more" href="${esc(ghUrl(o.name))}">View on GitHub</a>`;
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
    const now = S.proj.now;
    const priv = now.filter((p) => p.private).length;
    $('now-count').textContent = `${now.length} projects, ${priv} of them in private repos.`;
    $('now').innerHTML = now.map((p) => `<li class="card" id="proj-${esc(p.id)}">
      <h3>${esc(p.name)} <span class="chip ${esc(p.status.replace(/\s/g, ''))}">${esc(p.status)}</span></h3>
      <p>${esc(p.blurb)}</p>
      <div class="meta"><span>${esc(p.stack.join(' · '))}</span><span>Since ${esc(fmtMonth(p.started))}</span>
        ${p.private ? '<span>Private repo</span>' : `<a href="${esc(ghUrl(p.repo))}">Repo</a>`}
        ${p.post ? `<a href="#post/${esc(p.post)}">Write-up</a>` : ''}</div>
    </li>`).join('');
    $('early').innerHTML = S.proj.early.map((e) => `<li><span class="yr">${esc(e.year)}</span><div>
      <a href="${esc(ghUrl(e.name))}">${esc(e.name)}</a><p>${esc(e.blurb)} <span class="lang">${esc(e.lang)}</span></p></div></li>`).join('');
  }

  /* ---------- dispatch ---------- */
  const plain = (md) => md.split(/\n{2,}/).filter((b) => b.trim() && !/^(#|\d+\.|-|\*\s|>|```)/.test(b.trim()))
    .map((b) => b.replace(/\*\*|__|\*|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim());

  async function renderDispatch() {
    $('mast-date').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const posts = S.posts;
    if (!posts.length) { $('news').innerHTML = '<p>No dispatches yet.</p>'; return; }
    const [lead, ...rest] = posts;
    let excerpt = '';
    try { excerpt = plain(await getText('posts/' + lead.slug + '.md')).slice(0, 2).map((p) => `<p>${esc(p)}</p>`).join(''); } catch (e) { excerpt = ''; }
    $('news').innerHTML = `<article class="lead">
        <p class="kicker">${esc(lead.kicker)}</p>
        <h3><a href="#post/${esc(lead.slug)}">${esc(lead.title)}</a></h3>
        <p class="dek">${esc(lead.dek)}</p>
        <div class="excerpt">${excerpt}</div>
        <a class="readon" href="#post/${esc(lead.slug)}">Continue reading</a>
        <span class="date">${esc(fmtDate(lead.date))}</span>
      </article>
      <div class="side">${rest.map((p) => `<article><p class="kicker">${esc(p.kicker)}</p>
        <h3><a href="#post/${esc(p.slug)}">${esc(p.title)}</a></h3><p>${esc(p.dek)}</p><span class="date">${esc(fmtDate(p.date))}</span></article>`).join('')}</div>`;
  }

  async function showPost(slug) {
    const meta = S.posts.find((p) => p.slug === slug);
    $('home').hidden = true; $('post').hidden = false; window.scrollTo(0, 0);
    $('post-kicker').textContent = meta ? meta.kicker : '';
    $('post-title').textContent = meta ? meta.title : 'Not found';
    $('post-dek').textContent = meta ? meta.dek : 'That dispatch does not exist.';
    $('post-date').textContent = meta ? `By ${S.site.name} · ${fmtDate(meta.date)}` : '';
    $('post-body').innerHTML = '';
    document.title = (meta ? meta.title + ' · ' : '') + S.site.name;
    if (!meta) return;
    try {
      const md = await getText('posts/' + slug + '.md');
      $('post-body').innerHTML = window.marked ? window.marked.parse(md) : plain(md).map((p) => `<p>${esc(p)}</p>`).join('');
    } catch (e) { $('post-body').innerHTML = '<p>This dispatch could not be loaded. Try refreshing the page.</p>'; }
  }

  /* ---------- github ---------- */
  async function renderGithub() {
    const { now, early } = S.proj;
    const since = Math.min(...early.map((e) => e.year));
    const draw = (u) => {
      $('stats').innerHTML = [
        [u ? u.public_repos : early.length, 'Public repos'],
        [now.filter((p) => p.private).length, 'Private projects'],
        [u ? u.followers : '—', 'Followers'],
        [u ? new Date(u.created_at).getFullYear() : since, 'On GitHub since'],
      ].map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('');
    };
    draw(null);
    $('gh-link').href = S.site.links.github;
    const counts = {};
    now.forEach((p) => { const l = p.stack[0]; counts[l] = (counts[l] || 0) + 1; });
    early.forEach((e) => { counts[e.lang] = (counts[e.lang] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 7);
    const max = top.length ? top[0][1] : 1;
    $('langs').innerHTML = top.map(([l, n]) => `<div class="bar"><span>${esc(l)}</span><i style="width:${(n / max * 100).toFixed(1)}%"></i><em>${n}</em></div>`).join('');
    $('skills').innerHTML = S.site.skills.map((s) => `<div><dt>${esc(s.group)}</dt><dd>${esc(s.items)}</dd></div>`).join('');

    const key = 'gh-user-' + S.site.github;
    let u = null;
    try { u = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch (e) { u = null; }
    if (!u) {
      try {
        const r = await fetch('https://api.github.com/users/' + encodeURIComponent(S.site.github));
        if (r.ok) { u = await r.json(); try { sessionStorage.setItem(key, JSON.stringify(u)); } catch (e) { /* storage unavailable */ } }
      } catch (e) { u = null; }
    }
    if (u) draw(u);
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
    const m = location.hash.match(/^#post\/([a-z0-9-]+)$/);
    if (m) { showPost(m[1]); return; }
    const wasPost = !$('post').hidden;
    $('post').hidden = true; $('home').hidden = false;
    document.title = S.site.name;
    const id = location.hash.slice(1);
    const el = id && document.getElementById(id);
    if (el) el.scrollIntoView();
    else if (wasPost) window.scrollTo(0, 0);
  }

  async function boot() {
    $('year').textContent = new Date().getFullYear();
    try {
      const [site, proj, posts] = await Promise.all([getJSON('data/site.json'), getJSON('data/projects.json'), getJSON('posts/index.json')]);
      S.site = site; S.proj = proj; S.posts = posts.slice().sort((a, b) => b.date.localeCompare(a.date));
    } catch (e) {
      $('summary').textContent = 'This page could not load its data. If you opened it as a file, serve the folder over HTTP instead.';
      return;
    }
    renderHero(); wireMap(); renderStop(S.sel); renderProjects(); renderGithub(); renderContact();
    await renderDispatch();
    window.addEventListener('hashchange', route);
    route();
  }

  boot();
}
