import { randomUUID } from 'node:crypto';
import { FORUM_DRAFT_CHANNELS } from '@knitcraft/shared/contracts/desktop';
import { handleDesktop } from '@knitcraft/ipc/desktop';
import type { PluginContext } from '@knitcraft/main/plugin-host';

export default function activate(context: PluginContext): void {
  const desktop = context.require('desktop');
  for (const channel of FORUM_DRAFT_CHANNELS) context.handle(channel, (_event, input, trusted) =>
    handleDesktop(channel, input, trusted(), randomUUID(), desktop), true);
}
