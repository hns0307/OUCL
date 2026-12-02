import { MESSAGES } from '@knitcraft/shared/locales/messages';
import { useLauncher } from '@knitcraft/ui/launcher-state';
import { InstanceLaunchPanel, PlayerLaunchPanel } from '@knitcraft/ui/LauncherHome';
import { PluginSlot } from '@knitcraft/ui/plugins/regions';
import { useWorkbench } from '@knitcraft/ui/plugins/context';
import type { Contribution } from '@knitcraft/ui/plugins/contracts';

function NoticeCard() {
  const navigate = useLauncher(state => state.setPage);
  return <section className="panel campus-notice" style={{ order: 10 }}>
    <h2>{MESSAGES.pluginCampusNotice}</h2>
    <button className="secondary" onClick={() => { navigate('campus-notice'); }}>{MESSAGES.pluginCampusNotice}</button>
  </section>;
}

function NoticePage() {
  const navigate = useLauncher(state => state.setPage);
  const { enabled } = useWorkbench();
  return <section className="panel">
    <p>{MESSAGES.pluginCampusNoticeBody}</p>
    {enabled('oucl.forum') && <button onClick={() => { navigate('announcements'); }}>{MESSAGES.uiForum}</button>}
  </section>;
}

function CampusHome() {
  return <div className="home-layout campus-home">
    <section className="home-main"><InstanceLaunchPanel /><PluginSlot name="home.cards" /></section>
    <PlayerLaunchPanel avatar={false} />
  </div>;
}

export default [
  { kind: 'slot', id: 'card', slot: 'home.cards', order: 10, component: NoticeCard },
  { kind: 'page', id: 'notices', route: 'campus-notice', order: 25, label: 'pluginCampusNotice', component: NoticePage },
  { kind: 'replacement', id: 'home', route: 'home', label: 'pluginCampusHome', component: CampusHome },
] satisfies readonly Contribution[];
