/* Browser entry: the page crew — seven companion-kit hosts, each with one job.
   Rebuild: ./scripts/rebuild-companion.sh

   Who does what
   - Spider (guide)        kit corner rails; ask-bar menu that follows the section in view;
                           anything it can't match becomes a draft in the contact form.
   - Dragon (sentinel)     nests in the sticky header, roams section rails across the page with
                           breatheFire/roar/signature on arrival; fire at the hire button; roars on send.
   - Hummingbird (scout)   hero CTA + one perch per process step; darts to the step you hover.
   - Butterfly (services)  one perch per service card; flutters to the card you're reading.
   - Peacock (showcase)    one perch per project card + about; struts over and fans on hover.
   - Cobra (career)        transit map + roles; slithers to the role picked on the map.
   - Bob (contact desk)    types while you type, nods at topics, shrugs at errors, works the send.

   Stage director: a helper is `lively` (wanders its perches) only while its section is on screen,
   and `calm` (rests at home) otherwise, so the crew comes alive where the visitor is and rests elsewhere.

   The page (assets/js/app.js) knows nothing about the crew: it fires `site:*` DOM events and the
   crew listens. The crew mounts after `site:ready`, because perches live inside rendered cards. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  CompanionHost,
  createCompanionController,
  createCompanionPrefsStore,
  speciesGreeting,
} from '@ashrithhc/companion-react';

/* ---------------------------------------------------------------- crew roster */

const KEY = 'ashrithhc.github.io.companion.';
/**
 * Prefs for one member. The in-memory copy is the source of truth, so it still works with
 * storage blocked. Only `visible` is persisted: motion is per-page stage state, so it is never
 * written (and two open tabs can't override each other's stage).
 */
function store(id, look) {
  const saved = createCompanionPrefsStore({ key: KEY + id, defaults: { look, motion: 'lively', corner: 'br', visible: true } });
  let mem = { ...saved.get(), look, motion: 'lively' };
  const listeners = new Set();
  return {
    key: saved.key,
    get: () => mem,
    set(patch) {
      mem = { ...mem, ...patch };
      if ('visible' in patch) saved.set({ visible: mem.visible });
      listeners.forEach((fn) => fn(mem));
      return mem;
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
const smooth = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

/** Section a helper belongs to (null = always on stage). */
const CREW = {
  spider: { look: 'plum', prefs: store('guide', 'plum'), ctl: createCompanionController(), stage: null },
  dragon: { look: 'soot', prefs: store('dragon', 'soot'), ctl: createCompanionController(), stage: null },
  hummingbird: { look: 'emerald', prefs: store('hero', 'emerald'), ctl: createCompanionController(), stage: ['#top'] },
  butterfly: { look: 'monarch', prefs: store('services', 'monarch'), ctl: createCompanionController(), stage: ['#services'] },
  peacock: { look: 'plume', prefs: store('work', 'plume'), ctl: createCompanionController(), stage: ['#work', '#about'] },
  cobra: { look: 'olive', prefs: store('career', 'olive'), ctl: createCompanionController(), stage: ['#resume'] },
  bob: { look: 'ash', prefs: store('desk', 'ash'), ctl: createCompanionController(), stage: ['#contact'] },
};
const MEMBERS = Object.values(CREW);

/* ---------------------------------------------------------------- page helpers */

const site = () => window.__SITE__ || {};
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function emailAddress() {
  const reversed = site().links?.emailReversed || window.__SITE_EMAIL_REVERSED__;
  return typeof reversed === 'string' && reversed ? reversed.split('').reverse().join('') : '';
}

function scrollTo(sel) {
  const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
  if (!el) return;
  el.scrollIntoView({ behavior: smooth(), block: sel === '#top' ? 'start' : 'nearest' });
  if (typeof sel === 'string' && sel.startsWith('#')) history.replaceState(null, '', sel);
}

function navigate(href) {
  if (!href) return;
  if (href.startsWith('mailto:')) window.location.href = href;
  else if (href.startsWith('http')) window.open(href, '_blank', 'noopener,noreferrer');
  else if (href.startsWith('#')) scrollTo(href);
  else window.location.href = href;
}

/** Hand the contact form a topic (and optional text); app.js scrolls there and fills it in. */
const draft = (topic, message) => document.dispatchEvent(new CustomEvent('site:draft', { detail: { topic, message } }));

/* ---------------------------------------------------------------- hooks */

function useMedia(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}

function useDocEvent(name, handler) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const on = (e) => ref.current(e);
    document.addEventListener(name, on);
    return () => document.removeEventListener(name, on);
  }, [name]);
}

/** True while any of the stage sections is meaningfully on screen. */
function useOnStage(selectors) {
  const [on, setOn] = useState(!selectors);
  useEffect(() => {
    if (!selectors) return;
    const els = selectors.map((s) => document.querySelector(s)).filter(Boolean);
    const seen = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
        setOn(seen.size > 0);
      },
      { rootMargin: '-12% 0px -12% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [selectors]);
  return on;
}

/**
 * Stage director: lively while on stage, calm (resting at home) off stage; a one-time
 * species reaction the first time the visitor arrives. Reduced motion is still forced
 * to `still` by the kit host, whatever this sets.
 */
function useStage(member) {
  const onStage = useOnStage(member.stage);
  const greeted = useRef(false);
  useEffect(() => {
    if (!member.stage) return;
    const want = onStage ? 'lively' : 'calm';
    if (member.prefs.get().motion !== want) member.prefs.set({ motion: want });
    if (!onStage || greeted.current) return;
    const t = setTimeout(() => { greeted.current = true; member.ctl.play('react'); }, 650);
    return () => clearTimeout(t);
  }, [onStage, member]);
  return onStage;
}

/**
 * Hover / focus an item → the companion visits that item's rail. Waits for the pointer to
 * settle, and never re-targets faster than `gapMs`, so sweeping across cards doesn't
 * ping-pong the companion; the last card hovered still wins.
 */
function useVisitOnHover(ctl, itemSel, railOf, { then = 'point', dwellMs = 6000, settleMs = 420, gapMs = 1300 } = {}) {
  useEffect(() => {
    let timer = 0;
    let last = 0;
    let lastRail = null;
    const visit = (item) => {
      const rail = railOf(item);
      if (!rail || (rail === lastRail && Date.now() - last < dwellMs - 800)) return;
      last = Date.now();
      lastRail = rail;
      ctl.goTo(rail, { then, dwellMs });
    };
    const schedule = (item, wait) => {
      clearTimeout(timer);
      timer = setTimeout(() => visit(item), Math.max(wait, last + gapMs - Date.now()));
    };
    const over = (e) => {
      if (e.pointerType === 'touch') return;
      const item = e.target.closest?.(itemSel);
      if (item && !item.contains(e.relatedTarget)) schedule(item, settleMs);
    };
    const out = (e) => {
      const item = e.target.closest?.(itemSel);
      if (item && !item.contains(e.relatedTarget)) clearTimeout(timer);
    };
    const focus = (e) => {
      const item = e.target.closest?.(itemSel);
      if (item) schedule(item, 0);
    };
    document.addEventListener('pointerover', over);
    document.addEventListener('pointerout', out);
    document.addEventListener('focusin', focus);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerout', out);
      document.removeEventListener('focusin', focus);
    };
  }, [ctl, itemSel, railOf, then, dwellMs, settleMs, gapMs]);
}

/** Section currently under the middle of the viewport (for the guide's greeting and menu). */
function useCurrentSection() {
  const [section, setSection] = useState('top');
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setSection(hit.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    $$('main > section[id]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return section;
}

/** A cue bubble that clears itself. */
function useCue(ttl = 7000) {
  const [text, setText] = useState(null);
  const timer = useRef(0);
  const say = useCallback(
    (t, ms = ttl) => {
      clearTimeout(timer.current);
      setText(t);
      if (t) timer.current = setTimeout(() => setText(null), ms);
    },
    [ttl],
  );
  useEffect(() => () => clearTimeout(timer.current), []);
  return [text, say];
}

/* ---------------------------------------------------------------- perches */

const perchesFrom = (home, visits, restMs = { min: 3_000, max: 6_500 }) => [
  { id: 'home', target: home, home: true, restMs: { min: 6_000, max: 12_000 } },
  ...visits.filter((sel) => document.querySelector(sel)).map((sel, i) => ({ id: 'v' + i, target: sel, restMs })),
];
const railIn = (item) => item.querySelector(':scope > .cp-rail-card');

/* ---------------------------------------------------------------- shared props */

const NO_KIT = [];
const GUIDE_KIT = ['quiet', 'home', 'hide'];
const only = (id) => [id];

/* ---------------------------------------------------------------- the guide (spider) */

const GUIDE_LINES = {
  top: 'Hi. I build software products. Ask me anything, or pick a place.',
  services: 'Six things I can build. Want a quote on one?',
  work: 'These are live projects; each opens its README.',
  about: 'The person behind the code.',
  resume: 'The thirty-second résumé. The cobra knows the map.',
  contact: 'Bob runs the desk. Type away, or ask me to start a draft.',
};

const GUIDE_LABELS = {
  askPlaceholder: 'Ask me, e.g. “pricing” or “Google”…',
  askItem: 'Turn “{q}” into a message',
};

function Guide({ section }) {
  const m = CREW.spider;
  const [cue, say] = useCue(9000);
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem(KEY + 'hinted') === '1'; } catch { /* storage blocked */ }
    if (seen) return;
    const t = setTimeout(() => {
      say('Lost? Ask me. I can start your message for you.');
      try { sessionStorage.setItem(KEY + 'hinted', '1'); } catch { /* storage blocked */ }
    }, 4500);
    return () => clearTimeout(t);
  }, [say]);

  const getMenuItems = useCallback((ctx) => {
    const mail = emailAddress();
    const here = ctx.data?.section;
    const page = [
      { id: 'freelance', label: 'Email me about freelance work', icon: '✉', href: mail ? `mailto:${mail}?subject=${encodeURIComponent('Freelance help')}` : '#contact', section: 'page', keywords: ['hire', 'freelance', 'email', 'rate', 'available', 'help'] },
      { id: 'brief', label: 'Start a fixed-price brief', icon: '✎', onSelect: () => draft('contract'), section: 'page', keywords: ['price', 'cost', 'quote', 'budget', 'contract', 'build', 'scope'] },
      { id: 'hourly', label: 'Ask about hourly work', icon: '◷', onSelect: () => draft('hourly'), section: 'page', keywords: ['hourly', 'hours', 'part-time', 'consult'] },
    ];
    if (here === 'resume') page.push({ id: 'li', label: 'Message me on LinkedIn', icon: 'in', href: site().links?.linkedin, section: 'page', keywords: ['linkedin', 'recruit', 'job', 'role'] });
    if (here === 'work') page.push({ id: 'gh', label: 'Browse all my code on GitHub', icon: '⌥', href: site().links?.github, section: 'page', keywords: ['github', 'code', 'repo', 'source'] });
    return [
      ...page,
      { href: '#services', label: 'What I can build', keywords: ['services', 'ai', 'agents', 'api', 'backend', 'data', 'mvp', 'mobile'] },
      { href: '#work', label: 'Recent work', keywords: ['projects', 'portfolio', 'nyaya', 'parrotmail'] },
      { href: '#about', label: 'About me', keywords: ['about', 'bio', 'background', 'interests'] },
      { href: '#resume', label: 'Résumé', keywords: ['resume', 'cv', 'experience', 'google', 'linkedin', 'career', 'skills', 'education'] },
      { href: '#contact', label: 'Contact', keywords: ['contact', 'message', 'talk', 'discord', 'reach'] },
      { href: '#crew-legend', label: 'Meet the page crew', keywords: ['crew', 'companions', 'animals', 'dragon', 'cobra', 'butterfly', 'bob'] },
    ];
  }, []);

  const greeting = useCallback((ctx) => GUIDE_LINES[ctx.data?.section] || speciesGreeting(ctx), []);
  const menuContext = useMemo(() => ({ section }), [section]);
  const perches = useMemo(() => [{ id: 'hero', target: '#top' }], []);
  const acts = useMemo(() => ({ click: 'menu+react', select: 'nod', idle: 'none' }), []);
  // Unmatched questions become a message draft: the guide hands it to Bob's desk.
  const onAsk = useCallback((q) => {
    draft('hello', q);
    m.ctl.play('nod');
  }, [m]);

  return (
    <CompanionHost
      mode="guest"
      prefsStore={m.prefs}
      controller={m.ctl}
      look={m.look}
      avatarChoices={only('spider')}
      className="cp-cast-guide"
      menuLayout="ask"
      greeting={greeting}
      menuContext={menuContext}
      getMenuItems={getMenuItems}
      onNavigate={navigate}
      onAsk={onAsk}
      kitItems={GUIDE_KIT}
      menuLabel="Page guide (spider): ask or jump to a section"
      menuLabels={GUIDE_LABELS}
      acts={acts}
      idleMs={0}
      perches={perches}
      cueText={cue}
      onCueDismiss={() => say(null)}
    />
  );
}

/* ---------------------------------------------------------------- dragon (page patrol) */

/** Section rails the dragon can ambient-wander (home stays `#rail-dragon` in the header). */
const DRAGON_ROOSTS = [
  '#rail-brand',
  '#rail-hero-cta',
  '#rail-services',
  '#rail-work',
  '#rail-about',
  '#rail-resume-map',
  '#rail-resume-jobs',
  '#rail-links',
  '#rail-desk',
];

/** When a section enters view, fly there and show a trait. */
const DRAGON_SECTION_RAILS = [
  { section: '#top', rail: '#rail-hero-cta', then: 'breatheFire' },
  { section: '#services', rail: '#rail-services', then: 'signature' },
  { section: '#work', rail: '#rail-work', then: 'roar' },
  { section: '#about', rail: '#rail-about', then: 'react' },
  { section: '#resume', rail: '#rail-resume-map', then: 'breatheFire' },
  { section: '#contact', rail: '#rail-desk', then: 'roar' },
];

function Dragon({ small }) {
  const m = CREW.dragon;
  // Was limited to header `#rail-dragon` + `#rail-brand` only — kit already allows N perches;
  // expanding visits is what lets lively ambient roam the whole page.
  const perches = useMemo(
    () => perchesFrom('#rail-dragon', DRAGON_ROOSTS, { min: 3_500, max: 7_500 }),
    [],
  );
  const acts = useMemo(
    () => ({ click: 'menu+signature', select: 'signature', idle: 'sleep', success: 'roar' }),
    [],
  );
  const getMenuItems = useCallback(() => [
    { id: 'hire', label: 'Work with me', icon: '★', onSelect: () => draft('freelance'), section: 'page', act: 'breatheFire' },
    { href: '#services', label: 'What I build', section: 'page' },
    { href: '#work', label: 'Recent fire', section: 'page' },
    { href: '#resume', label: 'Résumé', section: 'page' },
    { href: '#contact', label: 'Contact desk', section: 'page' },
    { href: '#crew-legend', label: 'Meet the crew', section: 'page' },
  ], []);

  // Guards the hire button: a puff of fire when someone lingers on it.
  useEffect(() => {
    let timer = 0;
    let last = 0;
    const over = (e) => {
      if (!e.target.closest?.('.nav-cta') || Date.now() - last < 25_000) return;
      clearTimeout(timer);
      timer = setTimeout(() => { last = Date.now(); m.ctl.play('breatheFire'); }, 500);
    };
    const out = (e) => { if (e.target.closest?.('.nav-cta')) clearTimeout(timer); };
    document.addEventListener('pointerover', over);
    document.addEventListener('pointerout', out);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerout', out);
    };
  }, [m]);

  // Scroll patrol: enter a section → heavy-fly to its rail and play a trait (throttled).
  useEffect(() => {
    let lastAt = 0;
    let lastRail = null;
    const seen = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) seen.add(e.target);
          else seen.delete(e.target);
        }
        if (Date.now() - lastAt < 9_000) return;
        const hit = DRAGON_SECTION_RAILS.find(({ section }) => {
          const el = document.querySelector(section);
          return el && seen.has(el);
        });
        if (!hit) return;
        const rail = document.querySelector(hit.rail);
        if (!rail || rail === lastRail) return;
        lastAt = Date.now();
        lastRail = rail;
        m.ctl.goTo(rail, { then: hit.then, dwellMs: 5_500 });
      },
      { rootMargin: '-28% 0px -40% 0px', threshold: 0.05 },
    );
    DRAGON_SECTION_RAILS.forEach(({ section }) => {
      const el = document.querySelector(section);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [m]);

  return (
    <CompanionHost
      mode="guest"
      prefsStore={m.prefs}
      controller={m.ctl}
      look={m.look}
      hidden={small}
      avatarChoices={only('dragon')}
      defaultPerches={false}
      size={0.56}
      className="cp-cast-dragon"
      greeting={speciesGreeting}
      menuLayout="ring"
      getMenuItems={getMenuItems}
      onNavigate={navigate}
      kitItems={NO_KIT}
      menuLabel="Page patrol (dragon)"
      acts={acts}
      idleMs={90_000}
      perches={perches}
    />
  );
}

/* ---------------------------------------------------------------- section helpers */

function Hummingbird() {
  const m = CREW.hummingbird;
  useStage(m);
  const perches = useMemo(() => perchesFrom('#rail-hero-cta', $$('#process .cp-rail-card').map((r) => '#' + r.id), { min: 2_500, max: 5_000 }), []);
  useVisitOnHover(m.ctl, '#process > li', railIn, { then: 'point', dwellMs: 5000 });
  const acts = useMemo(() => ({ click: 'menu+react', select: 'signature', idle: 'none' }), []);
  const getMenuItems = useCallback(() => [
    { id: 'touch', label: 'Get in touch', onSelect: () => draft('freelance'), section: 'page' },
    { href: '#resume', label: 'Skim the résumé', section: 'page' },
    { href: '#services', label: 'See services', section: 'page' },
    { href: '#crew-legend', label: 'Meet the crew', section: 'page' },
  ], []);
  return (
    <CompanionHost
      mode="guest" prefsStore={m.prefs} controller={m.ctl} look={m.look}
      avatarChoices={only('hummingbird')} defaultPerches={false} size={0.82} className="cp-cast-hero"
      greeting={speciesGreeting} menuLayout="ring" getMenuItems={getMenuItems} onNavigate={navigate}
      kitItems={NO_KIT} menuLabel="Hero scout (hummingbird)" acts={acts} idleMs={0} perches={perches}
    />
  );
}

function Butterfly() {
  const m = CREW.butterfly;
  useStage(m);
  const perches = useMemo(() => perchesFrom('#rail-services', $$('#service-list .cp-rail-card').map((r) => '#' + r.id)), []);
  useVisitOnHover(m.ctl, '#service-list > li', railIn, { then: 'point', dwellMs: 7000 });
  const acts = useMemo(() => ({ click: 'menu+react', select: 'nod', idle: 'none' }), []);
  const getMenuItems = useCallback(() => [
    ...(site().services || []).map((s, i) => ({
      id: 'svc' + i,
      label: s.title,
      hint: s.proof,
      section: 'page',
      act: 'none',
      onSelect: () => {
        const card = document.querySelector(`#service-list > li[data-svc="${i}"]`);
        if (!card) return;
        scrollTo(card);
        setTimeout(() => m.ctl.goTo(railIn(card), { then: 'point', dwellMs: 7000 }), 450);
      },
    })),
    { id: 'ask', label: 'Ask about a build', icon: '✎', onSelect: () => draft('contract') },
  ], [m]);
  return (
    <CompanionHost
      mode="guest" prefsStore={m.prefs} controller={m.ctl} look={m.look}
      avatarChoices={only('butterfly')} defaultPerches={false} size={0.82} className="cp-cast-services"
      greeting={speciesGreeting} menuOverview="Pick a service and I’ll flutter over to it."
      getMenuItems={getMenuItems} onNavigate={navigate} kitItems={NO_KIT}
      menuLabel="Services helper (butterfly)" acts={acts} idleMs={0} perches={perches}
    />
  );
}

function Peacock() {
  const m = CREW.peacock;
  useStage(m);
  const perches = useMemo(() => perchesFrom('#rail-work', [...$$('#now .cp-rail-card').map((r) => '#' + r.id), '#rail-about']), []);
  useVisitOnHover(m.ctl, '#now > li', railIn, { then: 'fan', dwellMs: 6500 });
  const acts = useMemo(() => ({ click: 'menu+signature', select: 'nod', idle: 'none' }), []);
  const getMenuItems = useCallback(() => {
    const gh = site().github;
    return [
      ...(window.__SITE_PROJECTS__ || []).map((p) => ({
        id: 'p-' + p.id,
        label: p.name,
        hint: p.stack.join(' · '),
        href: gh ? `https://github.com/${gh}/${p.repo}` : '#work',
        section: 'page',
      })),
      { id: 'talk', label: 'Talk about a project', icon: '✎', onSelect: () => draft('freelance') },
      { href: '#about', label: 'About Ashrith' },
    ];
  }, []);
  return (
    <CompanionHost
      mode="guest" prefsStore={m.prefs} controller={m.ctl} look={m.look}
      avatarChoices={only('peacock')} defaultPerches={false} size={0.82} className="cp-cast-work"
      greeting={speciesGreeting} menuOverview="Live projects. Each one opens its README on GitHub."
      getMenuItems={getMenuItems} onNavigate={navigate} kitItems={NO_KIT}
      menuLabel="Work showcase (peacock)" acts={acts} idleMs={0} perches={perches}
    />
  );
}

function Cobra() {
  const m = CREW.cobra;
  useStage(m);
  const perches = useMemo(() => perchesFrom('#rail-resume-map', ['#rail-resume-jobs'], { min: 3_500, max: 7_000 }), []);
  // A station picked on the map: slither to that role in the list.
  useDocEvent('site:station', (e) => {
    const rail = document.getElementById('rail-job-' + e.detail?.id);
    if (rail) setTimeout(() => m.ctl.goTo(rail, { then: 'point', dwellMs: 7000 }), 250);
  });
  const acts = useMemo(() => ({ click: 'menu+signature', select: 'none', idle: 'none' }), []);
  const getMenuItems = useCallback(() => [
    ...(site().career || []).slice().reverse().map((c) => ({
      id: 'c-' + c.id,
      label: c.short,
      hint: `${c.role} · ${c.when}`,
      section: 'page',
      onSelect: () => {
        const stn = document.querySelector(`#net .stn[data-k="c:${c.id}"]`);
        if (stn) stn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      },
    })),
    { id: 'li', label: 'Message me on LinkedIn', href: site().links?.linkedin },
  ], []);
  return (
    <CompanionHost
      mode="guest" prefsStore={m.prefs} controller={m.ctl} look={m.look}
      avatarChoices={only('cobra')} defaultPerches={false} size={0.82} className="cp-cast-career"
      greeting={speciesGreeting} menuOverview="Pick a stop and I’ll take you to that role."
      getMenuItems={getMenuItems} onNavigate={navigate} kitItems={NO_KIT}
      menuLabel="Career map guide (cobra)" acts={acts} idleMs={0} perches={perches}
    />
  );
}

/* ---------------------------------------------------------------- Bob (contact desk) */

function Bob() {
  const m = CREW.bob;
  useStage(m);
  const [cue, say] = useCue(8000);
  const typing = useRef({ on: false, timer: 0 });
  const perches = useMemo(() => perchesFrom('#rail-desk', ['#rail-links'], { min: 4_000, max: 8_000 }), []);
  // Kit defaults for bob: busy → work (types), success → thumbsUp, error → shrug.
  // cue: 'none' — the bubble must not replace the thumbs-up / shrug it accompanies.
  const acts = useMemo(() => ({ click: 'menu+react', select: 'nod', idle: 'none', cue: 'none' }), []);

  const stopTyping = useCallback(() => {
    clearTimeout(typing.current.timer);
    if (typing.current.on) m.ctl.stop();
    typing.current.on = false;
  }, [m]);

  // Types along while the visitor writes; stops a moment after they pause.
  useEffect(() => {
    const onInput = (e) => {
      if (!e.target.closest?.('#form') || e.target.type === 'radio' || m.ctl.isBusy()) return;
      if (!typing.current.on) m.ctl.play('work');
      typing.current.on = true;
      clearTimeout(typing.current.timer);
      typing.current.timer = setTimeout(stopTyping, 1600);
    };
    document.addEventListener('input', onInput);
    return () => { document.removeEventListener('input', onInput); stopTyping(); };
  }, [m, stopTyping]);

  useDocEvent('site:topic', () => { if (!typing.current.on) m.ctl.play('nod'); });
  useDocEvent('site:draft', (e) => {
    setTimeout(() => { if (!typing.current.on && !m.ctl.isBusy()) m.ctl.play('nod'); }, 900);
    if (e.detail?.message) say('Your question is in the message box. Add your name and send.');
  });
  useDocEvent('site:contact', (e) => {
    const d = e.detail || {};
    stopTyping();
    switch (d.state) {
      case 'invalid':
        m.ctl.emit('error');
        break;
      case 'sending':
        // Works the send, then thumbs-up or shrug when it settles.
        m.ctl.whileBusy(d.promise).catch(() => {});
        break;
      case 'sent':
        say(`Got it${d.name ? ', ' + d.name : ''}! Ashrith will reply by email.`);
        CREW.dragon.ctl.emit('success');
        break;
      case 'mailto':
        m.ctl.play('thumbsUp');
        say('Your email app has the message. Just press send.');
        break;
      case 'failed':
        say('That didn’t send. Try again, or email directly.');
        break;
      default:
    }
  });

  const getMenuItems = useCallback(() => [
    ...(site().topics || []).map((t) => ({ id: 't-' + t.id, label: t.label, hint: 'Start a message', section: 'page', onSelect: () => draft(t.id) })),
    { id: 'reveal', label: 'Show the email address', onSelect: () => { const b = document.getElementById('reveal'); if (b) b.click(); } },
    { id: 'li', label: 'Connect on LinkedIn', href: site().links?.linkedin },
  ], []);

  return (
    <CompanionHost
      mode="guest" prefsStore={m.prefs} controller={m.ctl} look={m.look}
      avatarChoices={only('bob')} defaultPerches={false} size={0.82} className="cp-cast-desk"
      greeting={speciesGreeting} menuOverview="I run the contact desk. What’s it about?"
      getMenuItems={getMenuItems} onNavigate={navigate} kitItems={NO_KIT}
      menuLabel="Contact desk (Bob)" acts={acts} idleMs={0} perches={perches}
      cueText={cue} onCueDismiss={() => say(null)}
    />
  );
}

/* ---------------------------------------------------------------- crew controls */

/** True while any member is shown; one switch hides or restores the whole crew. */
function useCrewShown() {
  const read = () => MEMBERS.some((mb) => mb.prefs.get().visible);
  const [shown, setShown] = useState(read);
  useEffect(() => {
    const offs = MEMBERS.map((mb) => mb.prefs.subscribe(() => setShown(read())));
    return () => offs.forEach((off) => off());
  }, []);
  return shown;
}
const setCrew = (visible) => MEMBERS.forEach((mb) => mb.prefs.set({ visible }));

/** Legend buttons in the footer (rendered by app.js) call a member up to show its job. */
function useLegend(shown) {
  useEffect(() => {
    const toggle = document.getElementById('crew-toggle');
    if (toggle) {
      toggle.hidden = false;
      toggle.textContent = shown ? 'Hide the crew' : 'Show the crew';
    }
    const legend = document.getElementById('crew-legend');
    if (legend) legend.hidden = false;
  }, [shown]);
  useDocEvent('click', (e) => {
    if (e.target.closest?.('[data-crew-toggle]')) {
      setCrew(!MEMBERS.some((mb) => mb.prefs.get().visible));
      return;
    }
    const btn = e.target.closest?.('[data-crew]');
    const m = btn && CREW[btn.dataset.crew];
    if (!m) return;
    if (!m.prefs.get().visible) m.prefs.set({ visible: true });
    if (m.stage) scrollTo(m.stage[0]);
    setTimeout(() => m.ctl.play('signature'), m.stage ? 900 : 150);
  });
}

function Crew() {
  // The header wraps its nav onto a second row below ~760px; the dragon's perch goes with it.
  const small = useMedia('(max-width: 760px)');
  const section = useCurrentSection();
  const shown = useCrewShown();
  useLegend(shown);
  return (
    <>
      {!shown && (
        <div className="cp-restore-slot">
          <button type="button" className="cp-restore" onClick={() => setCrew(true)}>Show the page crew</button>
        </div>
      )}
      <Guide section={section} />
      <Dragon small={small} />
      <Hummingbird />
      <Butterfly />
      <Peacock />
      <Cobra />
      <Bob />
    </>
  );
}

function start() {
  const root = document.getElementById('companion-root');
  if (root && !root.dataset.mounted) {
    root.dataset.mounted = '1';
    createRoot(root).render(<Crew />);
  }
}
if (document.documentElement.dataset.siteReady) start();
else document.addEventListener('site:ready', start, { once: true });
