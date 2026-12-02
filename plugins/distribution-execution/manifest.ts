import { declarePlugin } from '@knitcraft/shared/plugins/manifest';
import { DISTRIBUTION_EXECUTION_CAPABILITY, DISTRIBUTION_EXECUTION_CHANNELS } from '@knitcraft/shared/contracts/distribution-execution';

export default declarePlugin({
  id: 'oucl.distribution-execution',
  version: '1.0.0',
  sdkVersion: 1,
  capabilities: [DISTRIBUTION_EXECUTION_CAPABILITY],
  channels: [...DISTRIBUTION_EXECUTION_CHANNELS],
  dependencies: [{ id: 'oucl.storage', major: 1 }, { id: 'oucl.distribution-history', major: 1 }],
});
