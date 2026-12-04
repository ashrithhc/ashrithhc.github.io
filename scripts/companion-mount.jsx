/* Browser entry: one companion-kit host — Ash-look Bob at the contact desk.
   Rebuild: ./scripts/rebuild-companion.sh

   Bob (ash look) types while you type, nods at topics, shrugs at errors, and works the send.
   The page (assets/js/app.js) fires `site:*` DOM events; this host listens. Mounts after
   `site:ready` so the desk rail exists. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  CompanionHost,
  createCompanionController,
  createCompanionPrefsStore,
  speciesGreeting,
} from '@ashrithhc/companion-react';

const KEY = 'ashrithhc.github.io.companion.desk';
const LOOK = 'ash';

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

function emailAddress() {
  const reversed = site().links?.emailReversed || window.__SITE_EMAIL_REVERSED__;
  return typeof reversed === 'string' && reversed ? reversed.split('').reverse().join('') : '';
}

function navigate(href) {
  if (!href) return;
  if (href.startsWith('mailto:')) window.location.href = href;
  else if (href.startsWith('http')) window.open(href, '_blank', 'noopener,noreferrer');
  else if (href.startsWith('#')) {
    const el = document.querySelector(href);
    if (!el) return;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    el.scrollIntoView({ behavior, block: href === '#top' ? 'start' : 'nearest' });
    history.replaceState(null, '', href);
  } else window.location.href = href;
}

const draft = (topic, message) => document.dispatchEvent(new CustomEvent('site:draft', { detail: { topic, message } }));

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

function Bob() {
  const [cue, say] = useCue(8000);
  const typing = useRef({ on: false, timer: 0 });
  const perches = useMemo(
    () => [
      { id: 'home', target: '#rail-desk', home: true, restMs: { min: 6_000, max: 12_000 } },
      ...(document.querySelector('#rail-links')
        ? [{ id: 'links', target: '#rail-links', restMs: { min: 4_000, max: 8_000 } }]
        : []),
    ],
    [],
  );
  // Kit defaults for bob: busy → work (types), success → thumbsUp, error → shrug.
  // cue: 'none' — the bubble must not replace the thumbs-up / shrug it accompanies.
  const acts = useMemo(() => ({ click: 'menu+react', select: 'nod', idle: 'none', cue: 'none' }), []);

  const stopTyping = useCallback(() => {
    clearTimeout(typing.current.timer);
    if (typing.current.on) ctl.stop();
    typing.current.on = false;
  }, []);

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

  useDocEvent('site:topic', () => {
    if (!typing.current.on) ctl.play('nod');
  });
  useDocEvent('site:draft', (e) => {
    setTimeout(() => {
      if (!typing.current.on && !ctl.isBusy()) ctl.play('nod');
    }, 900);
    if (e.detail?.message) say('Your question is in the message box. Add your name and send.');
  });
  useDocEvent('site:contact', (e) => {
    const d = e.detail || {};
    stopTyping();
    switch (d.state) {
      case 'invalid':
        ctl.emit('error');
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
        say('That didn’t send. Try again, or email directly.');
        break;
      default:
    }
  });

  const getMenuItems = useCallback(() => {
    const mail = emailAddress();
    return [
      ...(site().topics || []).map((t) => ({
        id: 't-' + t.id,
        label: t.label,
        hint: 'Start a message',
        section: 'page',
        onSelect: () => draft(t.id),
      })),
      {
        id: 'reveal',
        label: 'Show the email address',
        onSelect: () => {
          const b = document.getElementById('reveal');
          if (b) b.click();
        },
      },
      { id: 'li', label: 'Connect on LinkedIn', href: site().links?.linkedin },
      ...(mail
        ? [{ id: 'mail', label: 'Email me', href: `mailto:${mail}?subject=${encodeURIComponent('Hello')}` }]
        : []),
      { href: '#services', label: 'What I can build' },
      { href: '#work', label: 'Recent work' },
      { href: '#about', label: 'About me' },
    ];
  }, []);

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
      greeting={speciesGreeting}
      menuOverview="I run the contact desk. What’s it about?"
      getMenuItems={getMenuItems}
      onNavigate={navigate}
      kitItems={['quiet', 'home', 'hide']}
      menuLabel="Contact desk (Bob)"
      acts={acts}
      idleMs={0}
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
