import { useRef } from 'react';
import { MESSAGES } from '../shared/locales/messages.js';
import type { Capability } from '../shared/contracts/handshake.js';
import { useConnection } from './state.js';
import { useLauncher } from './launcher-state.js';
import { useDesktop } from './desktop-state.js';
import { FirstRunGuide } from './FirstRunGuide.js';
import { InstanceOverview } from './InstanceOverview.js';
import { InstanceFolders } from './InstanceFolders.js';
import { Avatar } from './Avatar.js';
import { AccountsPanel } from './AccountsPanel.js';
import { LaunchControls } from './LaunchControls.js';
import type { useGameSessions } from './LaunchControls.js';
import { overviewSession } from './instance-overview.js';
import { ModPanel } from './ModPanel.js';
import { ContributionBoundary } from './Workbench.js';
import { DEFAULT_HOME } from './renderer-plugins.js';
import type { HomeCard, HomeReplacement } from './renderer-plugins.js';

/** The host keeps launch and profile controls mounted when a contribution replaces the overview. */
export function HomePage({ hidden, has, sessions, loaderName, cards, replacement, onReplacementError, onOpenAccounts }: {
  hidden: boolean;
  has: (capability: Capability) => boolean;
  sessions: ReturnType<typeof useGameSessions>;
  loaderName: (id: string) => string;
  cards: readonly HomeCard[];
  replacement: HomeReplacement | undefined;
  onReplacementError: () => void;
  onOpenAccounts: () => void;
}) {
  const { status } = useConnection();
  const state = useLauncher();
  const desktop = useDesktop();
  const appearance = desktop.preview ?? desktop.snapshot.appearance;
  const accountsFocus = useRef<HTMLDivElement>(null);
  const account = state.accounts.find(item => item.accountId === state.accountId);
  const instance = state.instances.find(item => item.instanceId === state.instanceId);
  return <div hidden={hidden} data-home={replacement?.id ?? DEFAULT_HOME.id}><FirstRunGuide settings={state.settings} rootId={state.rootId} accounts={state.accounts} accountId={state.accountId}
        enabled={has('settings.v1') && has('accounts.v1')} error={state.error ?? state.rootError ?? state.profileError} onOpenSettings={() => { state.setPage('settings'); }} onOpenAccounts={() => { accountsFocus.current?.focus(); }}
        onRetry={async () => { useLauncher.setState({ error: undefined }); await Promise.all([state.refreshRoots(), state.refreshProfiles(), state.refreshSettings()]); await state.refreshGame(); }} />
        <div className={`home-layout layout-${appearance.layout}`}><section className="home-main" hidden={!!replacement}><div className="adventure-card" style={{ order: appearance.homeOrder.indexOf('banner') }} hidden={appearance.homeHidden.includes('banner')}><div className="adventure-content"><span className="tag light">MINECRAFT JAVA EDITION</span><h2>{MESSAGES.uiAdventureTitle}</h2><p>{MESSAGES.uiAdventureSubtitle}</p></div><div className="landscape" aria-hidden="true"><i /><i /><i /><i /><span /></div></div>
        <section className="panel selected-instance" style={{ order: appearance.homeOrder.indexOf('game') }}><div className="section-heading"><h2>{MESSAGES.uiSelectedGame}</h2><span className="tag">{instance ? loaderName(instance.instanceId) : MESSAGES.uiVanilla}</span></div>
          {instance ? <><h3>{instance.displayName}</h3><div className="instance-facts"><span><small>{MESSAGES.uiGameVersion}</small><strong>{instance.mcVersionId}</strong></span></div>
            <InstanceOverview key={`${state.rootId}:${instance.instanceId}`} instance={instance} rootId={state.rootId} targetsEnabled={has('task-targets.v1')} sessions={sessions} tasks={state.tasks} onOpenTasks={() => { state.setPage('downloads'); }} />
            {instance.state === 'ready' && has('instance-folders.v1') && <InstanceFolders key={`${state.rootId}:${instance.instanceId}`} instanceId={instance.instanceId} />}
          </> : !has('instances.v1') ? <p role="status">{status === 'connecting' ? MESSAGES.connecting : MESSAGES.rootsUnavailable}</p> : <div className="empty-state"><h3>{MESSAGES.uiStartHere}</h3><p>{MESSAGES.uiFirstInstall}</p><button onClick={() => { state.setPage(state.rootId ? 'downloads' : 'settings'); }}>{state.rootId ? MESSAGES.uiInstallGame : MESSAGES.chooseStorage}</button></div>}
        </section><button className="announcement-shortcut panel" style={{ order: appearance.homeOrder.indexOf('community') }} hidden={appearance.homeHidden.includes('community')} onClick={() => { state.setPage('announcements'); }}><span className="notice-icon">◇</span><span><strong>{MESSAGES.uiForum}</strong><small>{MESSAGES.uiForumLocal}</small></span><span>↗</span></button>
      {cards.map(({ id, Card }) => <ContributionBoundary key={id}><Card navigate={state.setPage} /></ContributionBoundary>)}
      </section>{replacement && <section className="home-main">
        <ContributionBoundary key={replacement.id} onError={onReplacementError}>
          <replacement.Home navigate={state.setPage} instance={instance && { displayName: instance.displayName, mcVersionId: instance.mcVersionId }} />
        </ContributionBoundary>
      </section>}<aside className="panel character-card"><div className="character-top"><span className="eyebrow">PLAYER PROFILE</span><span className="tag">{account?.kind === 'microsoft' ? MESSAGES.uiMicrosoft : account?.kind === 'yggdrasil' ? MESSAGES.uiYggdrasil : MESSAGES.uiOffline}</span></div><div className="avatar-stage"><Avatar /><div className="avatar-grid" /></div>
        <div className="player-name"><h2>{account?.displayName ?? MESSAGES.uiGuest}</h2><span>{account?.gameName ?? MESSAGES.uiChooseProfile}</span></div><div ref={accountsFocus} tabIndex={-1} className="accounts-focus"><AccountsPanel enabled={has('accounts.v1')} onManage={() => { onOpenAccounts(); }} /></div>
        {instance?.state === 'ready' ? <LaunchControls key={`${state.rootId}:${instance.instanceId}`} instance={instance} accountId={account?.ready ? account.accountId : undefined} current={overviewSession(instance.instanceId, sessions)} /> : <button className="primary" disabled>{MESSAGES.launchGame}</button>}
      </aside></div>{instance && <ModPanel key={`${state.rootId}:${instance.instanceId}`} instance={instance} enabled={has('mods.v1')} targetsEnabled={has('task-targets.v1')}
        rootId={state.rootId} maintenanceEnabled={has('mods-maintenance-preview.v1')} />}</div>;
}
