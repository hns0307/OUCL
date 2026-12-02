import { useEffect, useState } from 'react';
import { MESSAGES } from '../shared/locales/messages.js';
import { useConnection } from './state.js';
import { useLauncher } from './launcher-state.js';
import type { Page } from './launcher-state.js';
import { SettingsPage } from './SettingsPage.js';
import { VersionCatalog } from './VersionCatalog.js';
import { InstallPanel } from './InstallPanel.js';
import { TaskCenter } from './TaskCenter.js';
import { activeTask } from './task-query.js';
import { ResourceBrowser } from './ResourceBrowser.js';
import { PluginSlot } from './PluginSlot.js';
import { ForumPage } from './ForumPage.js';
import { useDesktop } from './desktop-state.js';
import type { Capability } from '../shared/contracts/handshake.js';
import { ToolsWorkspace } from './ToolsWorkspace.js';
import { SkinCenter } from './SkinCenter.js';
import { WebExtensions } from './WebExtensions.js';
import { MultiplayerCenter } from './MultiplayerCenter.js';
import { OnlineAccountsPanel } from './OnlineAccountsPanel.js';

import { useGameSessions } from './LaunchControls.js';
import { HomePage } from './HomePage.js';
import { ContributionBoundary, Workbench } from './Workbench.js';
import { availableRendererPlugins } from './renderer-plugins.js';
import type { RendererPlugin } from './renderer-plugins.js';
import { EXAMPLE_RENDERER_PLUGINS } from './workbench-examples.js';

const NAV: { id: Page; label: keyof typeof MESSAGES }[] = [{ id: 'home', label: 'uiHome' }, { id: 'downloads', label: 'uiDownloads' }, { id: 'announcements', label: 'uiForum' }, { id: 'tools', label: 'uiToolbox' }, { id: 'settings', label: 'uiSettings' }];
type DownloadTab = 'minecraft' | 'mod' | 'resourcepack' | 'shader' | 'library';
const TOOLS_NAV = [
  ['workspace', 'uiToolbox'], ['skin', 'uiSkinCenter'], ['web', 'uiWebCenter'], ['accounts', 'uiAccountCenter'], ['multiplayer', 'uiMultiplayerCenter'],
] as const;
type ToolPage = typeof TOOLS_NAV[number][0];
/** Desktop shell, sharing real profiles, instances and task state across persistent pages. */
export function App({ rendererPlugins = EXAMPLE_RENDERER_PLUGINS }: { rendererPlugins?: readonly RendererPlugin[] }) {
  const [examples, setExamples] = useState(false);
  const [alternateHome, setAlternateHome] = useState(false);
  const [alternateWorkbench, setAlternateWorkbench] = useState(false);
  const [failedHome, setFailedHome] = useState<string>();
  const [toolPage, setToolPage] = useState<ToolPage>('workspace');
  const [skinDraft, setSkinDraft] = useState<Uint8Array>();
  const { status, setStatus } = useConnection(); const state = useLauncher(); const desktop = useDesktop();
  const appearance = desktop.preview ?? desktop.snapshot.appearance;
  useEffect(() => { void desktop.load(); }, [desktop.load]);
  useEffect(() => {
    const root = document.documentElement; for (const [key, value] of Object.entries({ green: appearance.accent, page: appearance.background, surface: appearance.surface, ink: appearance.ink })) root.style.setProperty(`--${key}`, value);
  }, [appearance]);
  const [capabilities, setCapabilities] = useState<string[]>([]); const [downloadTab, setDownloadTab] = useState<DownloadTab>('minecraft'); const [versionId, setVersionId] = useState<string>();
  const has = (name: Capability): boolean => capabilities.includes(name);
  useEffect(() => {
    let active = true;
    let refreshId = 0;
    let initialized = false;
    const bridge = window.oucl;
    if (!bridge) { setStatus('disconnected'); return; }
    const refreshCapabilities = (): void => {
      const requestId = ++refreshId;
      void bridge.handshake().then(async result => {
        if (!active || requestId !== refreshId) return;
        if (!result.ok) {
          if (!initialized) setStatus('disconnected');
          return;
        }
        setCapabilities(result.data.capabilities);
        setStatus(result.data.capabilities.includes('instances.v1') ? 'connected' : 'disconnected');
        if (initialized) return;
        initialized = true;
        await Promise.all([state.refreshProfiles(), state.refreshSettings()]);
      }).catch(() => { if (active && requestId === refreshId && !initialized) setStatus('disconnected'); });
    };
    refreshCapabilities();
    window.addEventListener('focus', refreshCapabilities);
    return () => { active = false; window.removeEventListener('focus', refreshCapabilities); };
  }, [setStatus, state.refreshProfiles, state.refreshSettings]);
  useEffect(() => {
    // Do not replace an explicit history cursor every 15 seconds while the player browses its pages.
    const refresh = (): void => { if (!document.hidden && !useLauncher.getState().historyBrowsing) void state.refreshGame(); };
    refresh(); const timer = setInterval(refresh, 15000); document.addEventListener('visibilitychange', refresh);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', refresh); };
  }, [state.rootId, state.refreshGame]);
  const openCenter = (center: ToolPage): void => { setToolPage(center); state.setPage('tools'); };
  const plugins = examples ? availableRendererPlugins(rendererPlugins, has) : [];
  const cards = plugins.flatMap(({ id, Card }) => Card ? [{ id, Card }] : []);
  const routes = plugins.flatMap(({ id, route }) => route ? [{ id, page: `plugin:${id}` as const, ...route }] : []);
  const route = routes.find(item => item.page === state.page);
  const defaultNav = NAV.find(item => item.id === state.page);
  const activeNav = defaultNav ?? NAV[0]!;
  const page = defaultNav || route ? state.page : activeNav.id;
  const exampleHome = plugins.find(item => item.Home);
  const exampleWorkbench = plugins.find(item => item.workbench);
  const replacement = alternateHome && exampleHome?.Home && exampleHome.id !== failedHome
    ? { id: exampleHome.id, Home: exampleHome.Home } : undefined;
  const layout = alternateWorkbench ? exampleWorkbench?.workbench : undefined;
  useEffect(() => {
    if (state.page !== page) state.setPage(page);
  }, [page, state.page, state.setPage]);
  const sessions = useGameSessions(has('game.v1'), state.rootId);
  const instance = state.instances.find(i => i.instanceId === state.instanceId);
  const loaderName = (id: string): string => { const value = state.instanceLoaders[id]; return !value || value.kind === 'vanilla' ? MESSAGES.uiVanilla : `${value.kind === 'fabric' ? 'Fabric' : value.kind === 'quilt' ? 'Quilt' : value.kind === 'forge' ? 'Forge' : 'NeoForge'} ${value.version}`; };
  const activeTasks = state.tasks.filter(activeTask).length;
  const recoveryTasks = state.tasks.filter(task => task.state === 'needsRecovery').length;
  return <Workbench appearance={appearance} layout={layout}
    navigation={<header className="topbar"><div className="brand-lockup"><button className="sidebar-toggle secondary" aria-expanded={!appearance.sidebarCollapsed} aria-label={appearance.sidebarCollapsed ? MESSAGES.uiExpandSidebar : MESSAGES.uiCollapseSidebar} disabled={!desktop.loaded || desktop.busy} onClick={() => { void desktop.saveAppearance({ ...desktop.snapshot.appearance, sidebarCollapsed: !appearance.sidebarCollapsed }, true); }}>☰</button>{appearance.icon ? <img className="brand-custom-icon" src={appearance.icon} alt="" /> : <span className="brand-symbol">O<span /></span>}<strong>OUCL</strong><span className="brand-caption">{MESSAGES.uiBrandCaption}</span></div>
      <nav className="top-nav" aria-label={MESSAGES.uiNavigation}>{NAV.map(n => <button key={n.id} data-page={n.id} aria-current={page === n.id ? 'page' : undefined} onClick={() => { state.setPage(n.id); }}>{MESSAGES[n.label]}</button>)}
        {routes.map(item => <button key={item.id} data-page={item.page} aria-current={page === item.page ? 'page' : undefined}
          onClick={() => { state.setPage(item.page); }}>{item.label}</button>)}</nav>
      <span className="status" role="status" data-status={status}><i />{MESSAGES[status]}</span></header>}
    sidebar={<aside className="sidebar"><div className="sidebar-heading"><span>{MESSAGES.uiGames}</span><span className="count">{has('instances.v1') ? state.instances.length : '—'}</span></div>
      <div className="sidebar-list">{!has('instances.v1') ? <p className="sidebar-empty">{status === 'connecting' ? MESSAGES.connecting : MESSAGES.rootsUnavailable}</p> : state.instances.length === 0 ? <p className="sidebar-empty">{MESSAGES.uiNoGames}</p> : state.instances.map((item, index) => <button className="instance-item" aria-pressed={state.instanceId === item.instanceId} title={item.displayName} key={item.instanceId} data-instance-id={item.instanceId} onClick={() => { state.selectInstance(item.instanceId); state.setPage('home'); }}>
        <span className={`instance-icon icon-${index % 3}`}>◈</span><span><strong>{item.displayName}</strong><small>{item.mcVersionId} · {loaderName(item.instanceId)} · {item.state === 'ready' ? MESSAGES.stateReady : item.state === 'installing' ? MESSAGES.stateInstalling : item.state === 'needsRecovery' ? MESSAGES.stageRecovery : item.state === 'cancelled' ? MESSAGES.stageCancelled : MESSAGES.stageFailed}</small></span><span className="selected-dot" />
      </button>)}</div>
      {state.rootId && !state.instancesComplete && <p className="sidebar-empty">{MESSAGES.instancesPartial} <button disabled={state.gameListBusy} onClick={() => { void state.loadMoreGame(); }}>{MESSAGES.instancesLoadMore}</button></p>}
      <button className="add-game secondary" onClick={() => { setDownloadTab('minecraft'); state.setPage('downloads'); }}>＋ {MESSAGES.uiInstallGame}</button>
      <div className="sidebar-bottom"><span className="tiny-square" /><span>OUCL <strong>0.5.0</strong></span><small>{MESSAGES.uiLocalLibrary}</small></div>
    </aside>}>
    <main className="main-content"><div className="page-heading"><div>{!route && <span className="eyebrow">{page === 'home' ? 'YOUR NEXT ADVENTURE' : page === 'downloads' ? 'EXPLORE & DOWNLOAD' : page === 'announcements' ? 'STAY CONNECTED' : page === 'tools' ? 'CREATE & EXPERIMENT' : page === 'settings' ? 'MAKE IT YOURS' : ''}</span>}<h1>{route?.label ?? MESSAGES[activeNav.label]}</h1>{!route && <p>{page === 'home' ? MESSAGES.uiHomeSubtitle : page === 'downloads' ? MESSAGES.uiDownloadsSubtitle : page === 'announcements' ? MESSAGES.uiForumSubtitle : page === 'tools' ? MESSAGES.toolboxHint : page === 'settings' ? MESSAGES.uiSettingsSubtitle : ''}</p>}</div>
      {state.rootId && (activeTasks > 0 || recoveryTasks > 0 || !state.tasksComplete) && <button className="task-pill" onClick={() => { state.setPage('downloads'); }}>{MESSAGES.taskLoadedActive} {activeTasks} · {MESSAGES.taskRecoveryCount} {recoveryTasks}{!state.tasksComplete && <> · {MESSAGES.taskListPartial}</>}</button>}</div>
      {status === 'disconnected' && <p className="error-banner" role="alert">{MESSAGES.unavailable}</p>}
      <HomePage hidden={page !== 'home'} has={has} sessions={sessions} loaderName={loaderName} cards={cards}
        replacement={replacement} onReplacementError={() => { setFailedHome(replacement?.id); }} onOpenAccounts={() => { openCenter('accounts'); }} />
      {route && <ContributionBoundary key={route.id} fallback={<p role="alert">{MESSAGES.uiPluginRouteFailed}</p>}>
        <route.Page navigate={state.setPage} />
      </ContributionBoundary>}
      <div hidden={page !== 'downloads'}><div className="tabs download-tabs">{(['minecraft', 'mod', 'resourcepack', 'shader', 'library'] as const).map(id => <button key={id} aria-pressed={downloadTab === id} onClick={() => { setDownloadTab(id); }}>{id === 'minecraft' ? 'Minecraft' : id === 'mod' ? MESSAGES.uiMods : id === 'resourcepack' ? MESSAGES.uiResourcepacks : id === 'shader' ? MESSAGES.uiShaders : MESSAGES.uiLibrary}</button>)}</div>
        <div hidden={downloadTab !== 'minecraft'}><div className="download-note"><span className="source-badge">Mojang</span><p>{MESSAGES.uiVanillaDownloadHint}</p></div><div className="install-layout"><VersionCatalog enabled={has('catalog.v1')} selected={versionId} onSelect={setVersionId} /><InstallPanel enabled={has('instances.v1')} loadersEnabled={has('loaders.v1')} rootId={state.rootId} versionId={versionId} /></div><PluginSlot placement="downloads.minecraft" has={has} /></div>
        <div hidden={downloadTab === 'minecraft'}><ResourceBrowser enabled={has('resources.v1') && page === 'downloads' && downloadTab !== 'minecraft'}
          {...(instance ? { addonInstance: instance } : {})} modPlansEnabled={has('mods.v1')} {...(instance && state.instanceLoaders[instance.instanceId]?.kind !== 'vanilla' ? { instance } : {})}
          kind={downloadTab === 'resourcepack' ? 'resourcepack' : downloadTab === 'shader' ? 'shader' : 'mod'} libraryOnly={downloadTab === 'library'} /></div>
        {page === 'downloads' && <TaskCenter key={state.rootId ?? 'no-root'} distributionExecutionEnabled={has('distribution.execute.v1')} />}
      </div>
      {page === 'tools' && <>
        <nav className="tabs feature-center-tabs" aria-label={MESSAGES.uiToolbox}>
          {TOOLS_NAV.map(([id, label]) => <button type="button" key={id} aria-pressed={toolPage === id}
            onClick={() => { setToolPage(id); }}>{MESSAGES[label]}</button>)}
        </nav>
        {toolPage === 'workspace' && <ToolsWorkspace onlineEnabled={has('tools.isolated.v1')} distributionEnabled={has('distribution.preview.v1')}
          executionEnabled={has('distribution.execute.v1')} rootId={state.rootId}
          instanceId={instance?.state === 'ready' ? instance.instanceId : undefined}
          onTasks={() => { state.setPage('downloads'); void state.refreshGame(); }} />}
        {toolPage === 'skin' && (has('skin.v1') && window.oucl ? <SkinCenter bridge={window.oucl}
          {...(skinDraft ? { draftPng: skinDraft } : {})} onAccountsChanged={state.refreshProfiles} />
          : <p className="panel muted">{MESSAGES.unavailable}</p>)}
        {toolPage === 'web' && <WebExtensions enabled={has('web-extensions.v1')} instances={state.instances}
          onSkinDraft={png => { setSkinDraft(png); setToolPage('skin'); }} />}
        {toolPage === 'multiplayer' && <MultiplayerCenter enabled={has('multiplayer.v1')}
          instanceNames={Object.fromEntries(state.instances.map(item => [item.instanceId, item.displayName]))} />}
      </>}
      <div hidden={page !== 'tools' || toolPage !== 'accounts'}>
        <OnlineAccountsPanel enabled={page === 'tools' && toolPage === 'accounts' && has('accounts.online.v1')}
          onOpenSkin={() => { setToolPage('skin'); }} onUseAccount={() => { state.setPage('home'); }} />
      </div>
      <div hidden={page !== 'announcements'}><ForumPage /></div><div hidden={page !== 'settings'}>
        <SettingsPage enabled={has('settings.v1')} rootsEnabled={has('roots.v1')} downloadsEnabled={has('downloads.v1')} />
        <fieldset className="panel workbench-preferences">
          <legend>{MESSAGES.uiPluginExamples}</legend>
          <label><input type="checkbox" data-plugin-example="pages" checked={examples} onChange={event => { setExamples(event.currentTarget.checked); setAlternateHome(false); setAlternateWorkbench(false); setFailedHome(undefined); }} />{MESSAGES.uiPluginEnableExamples}</label>
          <label><input type="checkbox" data-plugin-example="home" disabled={!examples || !exampleHome} checked={examples && alternateHome} onChange={event => { setAlternateHome(event.currentTarget.checked); setFailedHome(undefined); }} />{MESSAGES.uiPluginReplaceHome}</label>
          <label><input type="checkbox" data-plugin-example="workbench" disabled={!examples || !exampleWorkbench} checked={examples && alternateWorkbench} onChange={event => { setAlternateWorkbench(event.currentTarget.checked); }} />{MESSAGES.uiPluginReplaceWorkbench}</label>
        </fieldset>
      </div>
      <footer className="page-footer"><span>OUCL</span><span>{MESSAGES.uiFooter}</span><span>0.5.0</span></footer>
    </main>
  </Workbench>;
}
