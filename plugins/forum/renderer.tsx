import { ForumPage } from './ForumPage.js';
import { useLauncher } from '@knitcraft/ui/launcher-state';
import { useDesktop } from '@knitcraft/ui/desktop-state';
import { MESSAGES } from '@knitcraft/shared/locales/messages';
import type { Contribution } from '@knitcraft/ui/plugins/contracts';

function ForumShortcut() {
  const appearance = useDesktop(state => state.preview ?? state.snapshot.appearance);
  const navigate = useLauncher(state => state.setPage);
  return <button className="announcement-shortcut panel" style={{ order: appearance.homeOrder.indexOf('community') }}
    hidden={appearance.homeHidden.includes('community')} onClick={() => { navigate('announcements'); }}>
    <span className="notice-icon">◇</span>
    <span><strong>{MESSAGES.uiForum}</strong><small>{MESSAGES.uiForumLocal}</small></span>
    <span>↗</span>
  </button>;
}

export default [
  { kind: 'page', id: 'forum', route: 'announcements', order: 20, requires: ['forum.v1'], label: 'uiForum', subtitle: 'uiForumSubtitle', component: () => <ForumPage /> },
  { kind: 'slot', id: 'shortcut', slot: 'home.cards', order: 0, requires: ['forum.v1'], component: ForumShortcut },
] satisfies readonly Contribution[];
