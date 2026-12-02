import { randomUUID } from 'node:crypto';
import { DISTRIBUTION_EXECUTION_CHANNELS, distributionExecutionFailure } from '@knitcraft/shared/contracts/distribution-execution';
import { DistributionExecutionAdapter } from '@knitcraft/ipc/distribution-execution';
import { DistributionExecutionOwners } from '@knitcraft/ipc/distribution-execution-owners';
import { configuredDistributionRuntime } from '@knitcraft/main/distribution-runtime';
import { PluginHostError } from '@knitcraft/main/plugin-host';
import type { PluginContext } from '@knitcraft/main/plugin-host';

export default async function activate(context: PluginContext): Promise<void> {
  const config = configuredDistributionRuntime();
  if (!config) throw new PluginHostError('missing');
  const root = await context.require('storage').readInstallation();
  if (!root) throw new PluginHostError('missing');
  const history = context.require('distributionHistory');
  context.onDispose(() => history.disableExecution());
  const runtime = await history.enableExecution(root.data.rootId.toLowerCase(), context.environment.packaged('../native'), config);
  const owners = new DistributionExecutionOwners(() => new DistributionExecutionAdapter(runtime.backend.document()));
  context.whileBusy(() => runtime.backend.hasLiveWork());
  context.onDispose(() => owners.close());
  context.onOwnerRevoked(id => owners.revoke(id));
  for (const channel of DISTRIBUTION_EXECUTION_CHANNELS) context.handle(channel, (event, input, trusted) => {
    const trace = randomUUID();
    return trusted() ? owners.handle(event.sender.id, channel, input, trusted, trace)
      : distributionExecutionFailure(trace, 'INVALID_SENDER', trace);
  });
}
