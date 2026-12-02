import { Component } from 'react';
import type { ReactNode } from 'react';
import { DEFAULT_WORKBENCH } from './renderer-plugins.js';
import type { WorkbenchLayout } from './renderer-plugins.js';

interface WorkbenchProps {
  appearance: { sidebarCollapsed: boolean; density: string };
  layout: WorkbenchLayout | undefined;
  navigation: ReactNode;
  sidebar: ReactNode;
  children: ReactNode;
}

/** Applies frame layout while retaining the same navigation, sidebar and content nodes. */
export function Workbench({ appearance, layout = DEFAULT_WORKBENCH, navigation, sidebar, children }: WorkbenchProps) {
  return <div className={`app-shell ${appearance.sidebarCollapsed ? 'sidebar-collapsed' : ''} density-${appearance.density}`}
    data-workbench={layout.id} data-sidebar={layout.sidebar} data-navigation={layout.navigation}>
    {navigation}
    <div className="workspace">{sidebar}{children}</div>
  </div>;
}

interface ContributionBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: () => void;
}

/** Contains a contributed view failure without unmounting the surrounding application. */
export class ContributionBoundary extends Component<ContributionBoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(): void {
    this.props.onError?.();
  }

  override render() {
    return this.state.failed ? this.props.fallback ?? null : this.props.children;
  }
}
