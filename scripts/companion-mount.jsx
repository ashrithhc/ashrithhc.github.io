/* Browser entry: mounts companion-kit cast on the static portfolio.
   Rebuild: ./scripts/rebuild-companion.sh */
import { createRoot } from 'react-dom/client';
import {
  CompanionHost,
  CompanionRestoreChip,
  createCompanionPrefsStore,
  speciesGreeting,
} from '@ashrithhc/companion-react';

/** Page guide (spider) — kit corner rails + restore chip. */
const guidePrefs = createCompanionPrefsStore({
  key: 'ashrithhc.github.io.companion.guide',
  defaults: { look: 'plum', motion: 'lively', corner: 'br' },
});

/** Hero header sentinel (dragon). */
const dragonPrefs = createCompanionPrefsStore({
  key: 'ashrithhc.github.io.companion.dragon',
  defaults: { look: 'soot', motion: 'lively', corner: 'br', visible: true },
});

/** Hero CTA scout (hummingbird). */
const heroPrefs = createCompanionPrefsStore({
  key: 'ashrithhc.github.io.companion.hero',
  defaults: { look: 'emerald', motion: 'lively', corner: 'br', visible: true },
});

/** Services scout (butterfly). */
const servicesPrefs = createCompanionPrefsStore({
  key: 'ashrithhc.github.io.companion.services',
  defaults: { look: 'monarch', motion: 'lively', corner: 'br', visible: true },
});

/** Work showcase (peacock). */
const workPrefs = createCompanionPrefsStore({
  key: 'ashrithhc.github.io.companion.work',
  defaults: { look: 'plume', motion: 'lively', corner: 'br', visible: true },
});

/** Career map guide (cobra / snake). */
const careerPrefs = createCompanionPrefsStore({
  key: 'ashrithhc.github.io.companion.career',
  defaults: { look: 'olive', motion: 'lively', corner: 'br', visible: true },
});

function emailFromPage() {
  const reversed = window.__SITE_EMAIL_REVERSED__;
  if (typeof reversed === 'string' && reversed) return reversed.split('').reverse().join('');
  return 'ashrithhc@gmail.com';
}

function navigate(href) {
  if (!href) return;
  if (href.startsWith('mailto:')) {
    window.location.href = href;
    return;
  }
  if (href.startsWith('http')) {
    window.open(href, '_blank', 'noopener,noreferrer');
    return;
  }
  if (href.startsWith('#')) {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    history.replaceState(null, '', href);
    return;
  }
  window.location.href = href;
}

function guideMenu() {
  const mail = emailFromPage();
  return [
    { href: `mailto:${mail}?subject=${encodeURIComponent('Freelance help')}`, label: 'Freelance — email me' },
    { href: `mailto:${mail}?subject=${encodeURIComponent('A fixed-price build')}`, label: 'Contract build — email a brief' },
    { href: '#contact', label: 'Hourly or anything else' },
    { href: '#services', label: 'Services' },
    { href: '#work', label: 'Recent work' },
    { href: '#resume', label: 'Résumé' },
  ];
}

function dragonMenu() {
  return [
    { href: '#contact', label: 'Work with me', section: 'page' },
    { href: '#services', label: 'What I build', section: 'page' },
    { href: '#work', label: 'Recent fire', section: 'page' },
  ];
}

function heroMenu() {
  return [
    { href: '#contact', label: 'Get in touch', section: 'page' },
    { href: '#resume', label: 'Skim the résumé', section: 'page' },
    { href: '#services', label: 'See services', section: 'page' },
  ];
}

function servicesMenu() {
  return [
    { href: '#services', label: 'Browse services', section: 'page' },
    { href: '#contact', label: 'Ask about a build', section: 'page' },
    { href: '#work', label: 'Proof in recent work', section: 'page' },
  ];
}

function workMenu() {
  return [
    { href: '#work', label: 'Recent projects', section: 'page' },
    { href: '#about', label: 'About Ashrith', section: 'page' },
    { href: '#contact', label: 'Talk about a project', section: 'page' },
  ];
}

function careerMenu() {
  return [
    { href: '#resume', label: 'Career map', section: 'page' },
    { href: '#job-google', label: 'Google stop', section: 'page' },
    { href: '#job-linkedin', label: 'LinkedIn stop', section: 'page' },
    { href: '#contact', label: 'Hire / message', section: 'page' },
  ];
}

function App() {
  return (
    <>
      <div className="cp-restore-slot">
        <CompanionRestoreChip prefsStore={guidePrefs} label="Show page guide" />
      </div>

      {/* Spider — main page guide (kit corner rails) */}
      <CompanionHost
        mode="guest"
        prefsStore={guidePrefs}
        look="plum"
        avatarChoices={['spider']}
        greeting={speciesGreeting}
        menuOverview="Hi. I build software products — pick a way to reach me, or jump to a section."
        getMenuItems={guideMenu}
        onNavigate={navigate}
        kitItems={['quiet', 'home', 'hide']}
        menuLabel="Open page guide (spider)"
        perches={[{ id: 'hero', target: '#top' }]}
        className="cp-cast-guide"
      />

      {/* Dragon — header / hero sentinel (heavy flight; breatheFire signature) */}
      <CompanionHost
        mode="guest"
        prefsStore={dragonPrefs}
        look="soot"
        avatarChoices={['dragon']}
        defaultPerches={false}
        size={0.85}
        className="cp-cast-dragon"
        greeting={speciesGreeting}
        menuLayout="ring"
        menuOverview="Name it. I’ll fetch it… carefully."
        getMenuItems={dragonMenu}
        onNavigate={navigate}
        kitItems={[]}
        menuLabel="Hero sentinel (dragon)"
        acts={{ click: 'menu+signature', select: 'signature', idle: 'none' }}
        idleMs={0}
        perches={[
          { id: 'home', target: '#rail-dragon', home: true, restMs: { min: 5_500, max: 11_000 } },
          { id: 'engage', target: '#rail-dragon-visit', restMs: { min: 3_500, max: 7_000 } },
        ]}
      />

      {/* Hummingbird — hero CTA / process scout */}
      <CompanionHost
        mode="guest"
        prefsStore={heroPrefs}
        look="emerald"
        avatarChoices={['hummingbird']}
        defaultPerches={false}
        size={0.82}
        className="cp-cast-hero"
        greeting={speciesGreeting}
        menuLayout="ring"
        getMenuItems={heroMenu}
        onNavigate={navigate}
        kitItems={[]}
        menuLabel="Hero shortcuts (hummingbird)"
        acts={{ click: 'menu+react', select: 'signature', idle: 'none' }}
        idleMs={0}
        perches={[
          { id: 'home', target: '#rail-hero-cta', home: true, restMs: { min: 4_000, max: 9_000 } },
          { id: 'process', target: '#rail-process', restMs: { min: 2_500, max: 5_000 } },
        ]}
      />

      {/* Butterfly — services section helper (flutter locomotion + bask idle from kit) */}
      <CompanionHost
        mode="guest"
        prefsStore={servicesPrefs}
        look="monarch"
        avatarChoices={['butterfly']}
        defaultPerches={false}
        size={0.82}
        className="cp-cast-services"
        greeting={speciesGreeting}
        getMenuItems={servicesMenu}
        onNavigate={navigate}
        kitItems={[]}
        menuLabel="Services helper (butterfly)"
        menuOverview="Flutter over to a service, or ask about a build."
        acts={{ click: 'menu+react', select: 'signature', idle: 'none' }}
        idleMs={0}
        perches={[
          { id: 'home', target: '#rail-services', home: true, restMs: { min: 5_000, max: 11_000 } },
          { id: 'cards', target: '#rail-services-end', restMs: { min: 3_000, max: 6_000 } },
        ]}
      />

      {/* Peacock — work / about showcase (fan signature; strut on short trips) */}
      <CompanionHost
        mode="guest"
        prefsStore={workPrefs}
        look="plume"
        avatarChoices={['peacock']}
        defaultPerches={false}
        size={0.82}
        className="cp-cast-work"
        greeting={speciesGreeting}
        menuLayout="ring"
        getMenuItems={workMenu}
        onNavigate={navigate}
        kitItems={[]}
        menuLabel="Work showcase (peacock)"
        acts={{ click: 'menu+signature', select: 'signature', idle: 'none' }}
        idleMs={0}
        perches={[
          { id: 'home', target: '#rail-work', home: true, restMs: { min: 5_000, max: 10_000 } },
          { id: 'cards', target: '#rail-work-cards', restMs: { min: 3_000, max: 6_000 } },
          { id: 'about', target: '#rail-about', restMs: { min: 3_500, max: 7_000 } },
        ]}
      />

      {/* Cobra (snake) — career map guide (hiss signature; strike on error cue) */}
      <CompanionHost
        mode="guest"
        prefsStore={careerPrefs}
        look="olive"
        avatarChoices={['cobra']}
        defaultPerches={false}
        size={0.82}
        className="cp-cast-career"
        greeting={speciesGreeting}
        getMenuItems={careerMenu}
        onNavigate={navigate}
        kitItems={[]}
        menuLabel="Career map guide (snake)"
        menuOverview="Sssslide along the résumé — pick a stop or hiss for attention."
        acts={{ click: 'menu+signature', select: 'signature', idle: 'none' }}
        idleMs={0}
        perches={[
          { id: 'home', target: '#rail-resume-map', home: true, restMs: { min: 6_000, max: 12_000 } },
          { id: 'jobs', target: '#rail-resume-jobs', restMs: { min: 3_500, max: 7_000 } },
        ]}
      />
    </>
  );
}

const root = document.getElementById('companion-root');
if (root) createRoot(root).render(<App />);
