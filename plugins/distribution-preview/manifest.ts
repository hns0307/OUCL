import { declarePlugin } from '@knitcraft/shared/plugins/manifest';
import { DISTRIBUTION_CAPABILITY, DISTRIBUTION_CHANNELS } from '@knitcraft/shared/contracts/distribution-preview';

export default declarePlugin({
  id: 'oucl.distribution-preview',
  version: '1.0.0',
  sdkVersion: 1,
  capabilities: [DISTRIBUTION_CAPABILITY],
  channels: [...DISTRIBUTION_CHANNELS],
  dependencies: [{ id: 'oucl.storage', major: 1 }, { id: 'oucl.distribution-history', major: 1 }],
});
