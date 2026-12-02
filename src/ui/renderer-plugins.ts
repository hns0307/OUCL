import type { ComponentType } from 'react';
import type { Capability } from '../shared/contracts/handshake.js';
import type { InstanceSummary } from '../shared/contracts/instances.js';
import type { Page } from './launcher-state.js';

export interface WorkbenchLayout {
  id: string;
  sidebar: 'left' | 'right';
  navigation: 'center' | 'end';
}

interface PageCommands {
  navigate: (page: Page) => void;
}

export interface HomeCard {
  id: string;
  Card: ComponentType<PageCommands>;
}

export interface HomeReplacement {
  id: string;
  Home: ComponentType<PageCommands & {
    instance: Pick<InstanceSummary, 'displayName' | 'mcVersionId'> | undefined;
  }>;
}

export interface RendererPlugin {
  id: string;
  order?: number;
  requires?: readonly Capability[];
  Card?: HomeCard['Card'];
  route?: { label: string; Page: ComponentType<PageCommands> };
  Home?: HomeReplacement['Home'];
  workbench?: WorkbenchLayout;
}

export const DEFAULT_HOME = { id: 'oucl.home' } as const;
export const DEFAULT_WORKBENCH = { id: 'oucl.workbench', sidebar: 'left', navigation: 'center' } as const satisfies WorkbenchLayout;

/** Ignores duplicate identifiers and unmet requirements before exposing contributions. */
export function availableRendererPlugins(plugins: readonly RendererPlugin[], has: (capability: Capability) => boolean) {
  const counts = new Map<string, number>();
  for (const { id } of plugins) counts.set(id, (counts.get(id) ?? 0) + 1);
  return plugins.filter(({ id, requires }) => counts.get(id) === 1 && (!requires || requires.every(has)))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.id.localeCompare(b.id));
}
