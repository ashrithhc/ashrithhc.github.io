/* Browser entry: mounts companion-kit on the static portfolio.
   Rebuild: npm run companion (from repo root) or scripts/rebuild-companion.sh */
import { createRoot } from 'react-dom/client';
import {
  CompanionHost,
  CompanionRestoreChip,
  createCompanionPrefsStore,
  speciesGreeting,
} from '@ashrithhc/companion-react';

const prefs = createCompanionPrefsStore({
  key: 'ashrithhc.github.io.companion',
  // plum / mint → spider (rappel locomotion); look prop below overrides stale bird prefs
  defaults: { look: 'plum', motion: 'lively', corner: 'br' },
});

function emailFromPage() {
  // Prefer the reversed address already on the page data when available.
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

function menuItems() {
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

function App() {
  return (
    <>
      <div className="cp-restore-slot">
        <CompanionRestoreChip prefsStore={prefs} />
      </div>
      <CompanionHost
        mode="guest"
        prefsStore={prefs}
        look="plum"
        avatarChoices={['spider']}
        greeting={speciesGreeting}
        menuOverview="Welcome. I build and manage coding agents — pick how you'd like to work together, or jump to a section."
        getMenuItems={menuItems}
        onNavigate={navigate}
        kitItems={['avatar', 'quiet', 'home', 'hide']}
        menuLabel="Open companion guide"
        perches={[{ id: 'hero', target: '#top' }]}
      />
    </>
  );
}

const root = document.getElementById('companion-root');
if (root) createRoot(root).render(<App />);
