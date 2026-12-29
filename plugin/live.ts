import type { PluginModule } from '@gameslate/sdk/plugin';
import { dusklightSource } from './twilight-princess/dusklight/source.js';
import { twilightPrincessPack } from './twilight-princess/pack.js';

const plugin: PluginModule = {
    id: 'twilight-princess',
    packs: [twilightPrincessPack],
    /* each way of playing it is a source of its own over the same state (state.ts) */
    sources: [dusklightSource],
};
export default plugin;
