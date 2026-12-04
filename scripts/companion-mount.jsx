/* Browser entry: one companion-kit host — Ash-look Bob, keeper of the shelves.
   Rebuild: ./scripts/rebuild-companion.sh

   What Bob offers a visitor:
   - A short guided tour: he walks shelf to shelf and says what each one holds.
   - Starter messages: pick a freelance option and he drafts the opening lines.
   - Ask bar: type a question in his menu and he puts it in the contact form.
   - Contact shortcuts: copy the email, show it, LinkedIn, GitHub.
   - Desk work: types while you type, nods at topics, shrugs at errors, works the send.
   - Memory: points back to where you were, and notices an unsent draft.
   - ⌘/Ctrl+Shift+M opens his menu.

   The page (assets/js/app.js) fires `site:*` DOM events; this host listens and answers
   with `site:draft`. Mounts after `site:ready` so the rails exist. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  CompanionHost,
  createCompanionController,
  createCompanionPrefsStore,
} from '@ashrithhc/companion-react';

const KEY = 'ashrithhc.github.io.companion.desk';
const LOOK = 'ash';
const KIT_DEMO = 'https://ashrithhc.github.io/companion-kit/demo/';
const KIT_DOCS = 'https://github.com/ashrithhc/companion-kit#readme';

/**
 * Prefs for Bob. The in-memory copy is the source of truth, so it still works with
 * storage blocked. Only `visible` is persisted: motion stays lively for this page
 * (kit still forces `still` under reduced motion).
 */
function store() {
  const saved = createCompanionPrefsStore({
    key: KEY,
    defaults: { look: LOOK, motion: 'lively', corner: 'br', visible: true },
  });
  let mem = { ...saved.get(), look: LOOK, motion: 'lively' };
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

const prefs = store();
const ctl = createCompanionController();

const site = () => window.__SITE__ || {};
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function emailAddress() {
  const reversed = site().links?.emailReversed || window.__SITE_EMAIL_REVERSED__;
  return typeof reversed === 'string' && reversed ? reversed.split('').reverse().join('') : '';
}

function scrollTo(sel, block = 'start') {
  const el = document.querySelector(sel);
  if (el) el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block });
}

/* Bring a shelf into view with room above its plank, so Bob isn't under the sticky header. */
function showShelf(sel) {
  const el = document.querySelector(sel);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 140;
  window.scrollTo({ top: Math.max(0, top), behavior: reduced() ? 'auto' : 'smooth' });
}

function navigate(href) {
  if (!href) return;
  if (href.startsWith('mailto:')) window.location.href = href;
  else if (href.startsWith('http')) window.open(href, '_blank', 'noopener,noreferrer');
  else if (href.startsWith('#')) {
    scrollTo(href, href === '#top' ? 'start' : 'nearest');
    history.replaceState(null, '', href);
  } else window.location.href = href;
}

const draft = (topic, message) => document.dispatchEvent(new CustomEvent('site:draft', { detail: { topic, message } }));

/* Opening lines Bob drafts for each topic; the visitor fills in the rest. */
const STARTERS = {
  build: 'Hi Ashrith, I would like to build:\n\nWho it is for:\nRough timeline:\n',
  ai: 'Hi Ashrith, I have a product or workflow where AI could help:\n\nWhat it should do:\nWhat we use today:\n',
  hourly: 'Hi Ashrith, I could use a few hours of help with:\n\nRoughly how many hours:\n',
  hello: '',
};

/* What Bob says when a topic is picked from a freelance card. */
const TOPIC_TIPS = {
  build: 'A line on what it is and when you need it is plenty to start.',
  ai: 'Tell him what the AI should do. He will ask about the rest.',
  hourly: 'Say what you are stuck on and roughly how many hours.',
  hello: 'Anything goes. He reads every message.',
};

/* Guess a topic from free text typed into the ask bar. */
function topicFor(q) {
  if (/\b(ai|agent|llm|rag|gpt|claude|model|chatbot|assistant)s?\b/i.test(q)) return 'ai';
  if (/\b(hour|hourly|review|pair|advice|consult)/i.test(q)) return 'hourly';
  if (/\b(build|mvp|app|website|tool|product|backend|api)/i.test(q)) return 'build';
  return 'hello';
}

const TOUR = [
  { target: '#rail-about', section: '#about', text: 'About: who Ashrith is and how he works with AI tools.' },
  { target: '#rail-services', section: '#services', text: 'Freelance: three ways to work together. Each card can start a message.' },
  { target: '#rail-work', section: '#work', text: 'The workbench: what is being built right now. Each one links to its code.' },
  { target: '#rail-desk', section: '#contact', text: 'And this is my desk. Write here and I will help you send it.' },
];
const TOUR_STEP_MS = 5200;

function useDocEvent(name, handler) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const on = (e) => ref.current(e);
    document.addEventListener(name, on);
    return () => document.removeEventListener(name, on);
  }, [name]);
}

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

function useShown() {
  const [shown, setShown] = useState(() => prefs.get().visible);
  useEffect(() => prefs.subscribe(() => setShown(prefs.get().visible)), []);
  return shown;
}

/* Walks the shelves one by one. Picking a topic, drafting or sending cancels it. */
function useTour(say) {
  const timers = useRef([]);
  const stop = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  const start = useCallback(() => {
    stop();
    TOUR.forEach((step, i) => {
      timers.current.push(
        setTimeout(() => {
          if (!document.querySelector(step.target)) return;
          showShelf(step.section);
          // Let the scroll settle before walking over.
          timers.current.push(
            setTimeout(() => {
              ctl.goTo(step.target, { then: i === TOUR.length - 1 ? 'thumbsUp' : 'point', dwellMs: TOUR_STEP_MS - 600 });
              say(step.text, TOUR_STEP_MS - 400);
            }, reduced() ? 0 : 500),
          );
        }, i * TOUR_STEP_MS),
      );
    });
  }, [say, stop]);
  useEffect(() => stop, [stop]);
  return [start, stop];
}

function Bob() {
  const [cue, say] = useCue(8000);
  const [startTour, stopTour] = useTour(say);
  const typing = useRef({ on: false, timer: 0 });
  const perches = useMemo(
    () => [
      { id: 'home', target: '#rail-about', home: true, restMs: { min: 9_000, max: 16_000 } },
      ...['services', 'work']
        .filter((id) => document.getElementById('rail-' + id))
        .map((id) => ({ id, target: '#rail-' + id, restMs: { min: 4_000, max: 7_000 } })),
      { id: 'desk', target: '#rail-desk', restMs: { min: 6_000, max: 10_000 } },
    ],
    [],
  );
  // Kit defaults for bob: busy → work (types), success → thumbsUp, error → shrug.
  // cue: 'none' — the bubble must not replace the thumbs-up / shrug it accompanies.
  const acts = useMemo(() => ({ click: 'menu+react', select: 'nod', idle: 'none', cue: 'none'}), []);

  const stopTyping = useCallback(() => {
    clearTimeout(typing.current.timer);
    if (typing.current.on) ctl.stop();
    typing.current.on = false;
  }, []);

  /* An unsent draft from an earlier visit: point it out once. */
  useEffect(() => {
    const msg = document.getElementById('f-msg');
    if (!msg?.value.trim()) return undefined;
    const t = setTimeout(() => say('Your unsent message is still at the contact desk.', 9000), 2500);
    return () => clearTimeout(t);
  }, [say]);

  useEffect(() => {
    const onInput = (e) => {
      if (!e.target.closest?.('#form') || e.target.type === 'radio' || ctl.isBusy()) return;
      if (!typing.current.on) ctl.play('work');
      typing.current.on = true;
      clearTimeout(typing.current.timer);
      typing.current.timer = setTimeout(stopTyping, 1600);
    };
    document.addEventListener('input', onInput);
    return () => {
      document.removeEventListener('input', onInput);
      stopTyping();
    };
  }, [stopTyping]);

  useDocEvent('site:topic', (e) => {
    const d = e.detail || {};
    if (d.from === 'link') {
      stopTour();
      ctl.goTo('#rail-desk', { then: 'nod', dwellMs: 9000 });
      say(TOPIC_TIPS[d.id] || null);
    } else if (!typing.current.on) ctl.play('nod');
  });
  useDocEvent('site:draft', (e) => {
    stopTour();
    setTimeout(() => {
      if (!typing.current.on && !ctl.isBusy()) ctl.goTo('#rail-desk', { then: 'nod', dwellMs: 9000 });
    }, 700);
    if (e.detail?.message) say('It is in the message box. Fill in the gaps, add your name, and send.');
  });
  useDocEvent('site:contact', (e) => {
    const d = e.detail || {};
    stopTyping();
    stopTour();
    switch (d.state) {
      case 'invalid':
        ctl.emit('error');
        say('Almost. Check the note under the form.');
        break;
      case 'sending':
        ctl.whileBusy(d.promise).catch(() => {});
        break;
      case 'sent':
        say(`Got it${d.name ? ', ' + d.name : ''}! Ashrith will reply by email.`);
        ctl.emit('success');
        break;
      case 'mailto':
        ctl.play('thumbsUp');
        say('Your email app has the message. Just press send.');
        break;
      case 'failed':
        say('That did not send. Try again, or copy the email from my menu.');
        break;
      default:
    }
  });

  const copyEmail = useCallback(async () => {
    const mail = emailAddress();
    if (!mail) return;
    try {
      await navigator.clipboard.writeText(mail);
      ctl.play('thumbsUp');
      say(`Copied ${mail}`);
    } catch {
      say(mail, 12000);
    }
  }, [say]);

  const getMenuItems = useCallback(() => {
    const s = site();
    const mail = emailAddress();
    const options = s.freelance?.options || [];
    return [
      { id: 'tour', label: 'Show me around', hint: 'A quick walk past each shelf', icon: '→', section: 'page', act: 'none', keywords: ['tour', 'help', 'guide'], onSelect: startTour },
      ...options.map((o) => ({
        id: 'start-' + o.topic,
        label: o.title,
        hint: 'Start a message about this',
        icon: o.tag,
        section: 'page',
        keywords: ['freelance', 'hire', 'project', o.topic],
        // Only draft opening lines into an empty box; never pile them onto what the visitor wrote.
        onSelect: () => draft(o.topic, document.getElementById('f-msg')?.value.trim() ? '' : STARTERS[o.topic] || ''),
      })),
      { id: 'hello', label: 'Just say hi', hint: 'Open a blank message', icon: '✎', section: 'page', keywords: ['hello', 'contact', 'message'], onSelect: () => draft('hello') },
      ...(mail ? [{ id: 'copy-mail', label: 'Copy email address', icon: '@', section: 'page', act: 'none', keywords: ['email', 'mail', 'contact'], onSelect: copyEmail }] : []),
      { id: 'about', label: 'About', href: '#about', target: '#rail-about' },
      { id: 'services', label: 'Freelance', href: '#services', target: '#rail-services' },
      { id: 'work', label: 'Workbench', href: '#work', target: '#rail-work' },
      { id: 'contact', label: 'Contact', href: '#contact', target: '#rail-desk' },
      { id: 'li', label: 'LinkedIn', href: s.links?.linkedin, keywords: ['social'] },
      { id: 'gh', label: 'GitHub', href: s.links?.github, keywords: ['code', 'repos'] },
      { id: 'kit-demo', label: 'Meet the other companions', hint: 'companion-kit live demo', href: KIT_DEMO, keywords: ['bob', 'companion', 'demo'] },
      { id: 'kit-docs', label: 'How I am built', hint: 'companion-kit on GitHub', href: KIT_DOCS, keywords: ['bob', 'companion', 'docs'] },
    ];
  }, [copyEmail, startTour]);

  const onAsk = useCallback(
    (q) => {
      const text = q.trim();
      if (!text) return;
      draft(topicFor(text), text);
    },
    [],
  );

  return (
    <CompanionHost
      mode="guest"
      prefsStore={prefs}
      controller={ctl}
      look={LOOK}
      avatarChoices={['bob']}
      defaultPerches={false}
      size={0.82}
      className="cp-cast-desk"
      greeting="Hi, I'm Bob. I keep the shelves here."
      menuOverview="Ask me something and I will put it in a message to Ashrith, or pick one below."
      menuLayout="ask"
      onAsk={onAsk}
      getMenuItems={getMenuItems}
      onNavigate={navigate}
      kitItems={['quiet', 'home', 'hide']}
      menuLabel="Bob, the shelf keeper"
      acts={acts}
      idleMs={0}
      memory
      recallText={(spot) => `Last time you were at ${spot.label}.`}
      perches={perches}
      cueText={cue}
      onCueDismiss={() => say(null)}
    />
  );
}

function Companion() {
  const shown = useShown();

  useEffect(() => {
    const toggle = document.getElementById('companion-toggle');
    if (toggle) {
      toggle.hidden = false;
      toggle.textContent = shown ? 'Hide Bob' : 'Show Bob';
    }
    const note = document.getElementById('companion-note');
    if (note) note.hidden = false;
  }, [shown]);

  useDocEvent('click', (e) => {
    if (e.target.closest?.('[data-companion-toggle]')) {
      prefs.set({ visible: !prefs.get().visible });
    }
  });

  return (
    <>
      {!shown && (
        <div className="cp-restore-slot">
          <button type="button" className="cp-restore" onClick={() => prefs.set({ visible: true })}>
            Show Bob
          </button>
        </div>
      )}
      <Bob />
    </>
  );
}

function start() {
  const root = document.getElementById('companion-root');
  if (root && !root.dataset.mounted) {
    root.dataset.mounted = '1';
    createRoot(root).render(<Companion />);
  }
}
if (document.documentElement.dataset.siteReady) start();
else document.addEventListener('site:ready', start, { once: true });
