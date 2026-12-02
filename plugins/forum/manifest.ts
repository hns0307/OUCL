import { FORUM_DRAFT_CHANNELS } from '@knitcraft/shared/contracts/desktop';
import { declarePlugin } from '@knitcraft/shared/plugins/manifest';

export default declarePlugin({
  id: 'oucl.forum',
  version: '1.0.0',
  sdkVersion: 1,
  capabilities: ['forum.v1'],
  channels: FORUM_DRAFT_CHANNELS,
  dependencies: [{ id: 'oucl.desktop', major: 1 }],
});
