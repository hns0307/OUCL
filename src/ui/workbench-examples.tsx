import { MESSAGES } from '../shared/locales/messages.js';
import type { RendererPlugin } from './renderer-plugins.js';

export const EXAMPLE_RENDERER_PLUGINS = [
  {
    id: 'oucl.example-pages',
    requires: ['instances.v1'],
    Card: ({ navigate }) => <section className="panel" data-example-card>
      <h2>{MESSAGES.uiPluginExampleCard}</h2>
      <button type="button" onClick={() => { navigate('plugin:oucl.example-pages'); }}>{MESSAGES.uiPluginExamplePage}</button>
    </section>,
    route: {
      label: MESSAGES.uiPluginExamplePage,
      Page: ({ navigate }) => <section className="panel" data-example-page>
        <button type="button" onClick={() => { navigate('downloads'); }}>{MESSAGES.uiDownloads}</button>
      </section>,
    },
    Home: ({ navigate, instance }) => <section className="panel" data-example-home>
      <h2>{MESSAGES.uiSelectedGame}</h2>
      {instance && <p>{instance.displayName} · Minecraft {instance.mcVersionId}</p>}
      <button type="button" onClick={() => { navigate('downloads'); }}>{MESSAGES.uiInstallGame}</button>
    </section>,
  },
  {
    id: 'oucl.example-workbench',
    workbench: { id: 'oucl.example-workbench', sidebar: 'right', navigation: 'end' },
  },
] satisfies readonly RendererPlugin[];
