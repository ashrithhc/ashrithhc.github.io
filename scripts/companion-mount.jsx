/* Browser entry: Bob, in the Ash look, from companion-kit.
   Rebuild: ./scripts/rebuild-companion.sh

   He stands in the bottom-right corner and doesn't roam. Click him for a short overview of the page.
   Mounts after the page fires `site:ready`. */
import { createRoot } from 'react-dom/client';
import { CompanionHost, createCompanionPrefsStore } from '@ashrithhc/companion-react';

const prefs = createCompanionPrefsStore({
  key: 'ashrithhc.github.io.companion.desk',
  defaults: { look: 'ash', motion: 'calm', corner: 'br', visible: true },
});

/* One perch, so there is nowhere else to go. */
const PERCHES = [{ id: 'home', target: '#bob-spot', home: true, ephemeral: false }];

const OVERVIEW =
  'Pick anything off the shelf to read about it. Pull the lamp cord for evening light. There’s a letter at the bottom if you’d like to write.';

const MENU = [
  { id: 'shelf', label: 'The shelf', hint: 'Projects, hiring, off hours', href: '#top', section: 'page' },
  { id: 'letter', label: 'The letter', hint: 'Write to Ashrith', href: '#contact', section: 'page' },
];

function start() {
  const toggle = document.getElementById('companion-toggle');
  const sync = () => {
    toggle.textContent = prefs.get().visible ? 'Hide Bob' : 'Show Bob';
  };
  toggle.hidden = false;
  toggle.addEventListener('click', () => prefs.set({ visible: !prefs.get().visible }));
  prefs.subscribe(sync);
  sync();

  createRoot(document.getElementById('companion-root')).render(
    <CompanionHost
      mode="guest"
      prefsStore={prefs}
      look="ash"
      defaultPerches={false}
      perches={PERCHES}
      greeting="Hi, I’m Bob."
      menuOverview={OVERVIEW}
      menuLabels={{ page: 'On this page' }}
      menuLabel="Bob: about this page"
      hideLabel="Hide Bob"
      getMenuItems={() => MENU}
      onNavigate={(href) => document.querySelector(href).scrollIntoView()}
      kitItems={['hide']}
      idleMs={0}
    />,
  );
}

if (document.documentElement.dataset.siteReady) start();
else document.addEventListener('site:ready', start, { once: true });
