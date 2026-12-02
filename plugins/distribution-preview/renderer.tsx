import { useLauncher } from '@knitcraft/ui/launcher-state';
import { DistributionPanel } from '@knitcraft/ui/DistributionPanel';
import { useWorkbench } from '@knitcraft/ui/plugins/context';
import type { Contribution } from '@knitcraft/ui/plugins/contracts';

function Distribution() {
  const state = useLauncher();
  const { has } = useWorkbench();
  const instanceId = state.instances.find(item => item.instanceId === state.instanceId && item.state === 'ready')?.instanceId;
  return <DistributionPanel key={state.rootId + ':' + instanceId} enabled executionEnabled={has('distribution.execute.v1')}
    rootId={state.rootId} instanceId={instanceId} onTasks={() => { state.setPage('downloads'); void state.refreshGame(); }} />;
}

export default [
  { kind: 'tab', id: 'distribution', group: 'local', label: 'distributionTitle', order: 20,
    requires: ['distribution.preview.v1'], component: Distribution },
] satisfies readonly Contribution[];
