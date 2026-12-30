import type { PluginModule } from '@mabelguide/sdk/plugin';
import { dusklightSource } from './twilight-princess/dusklight/source.js';
import { gamecubeSource } from './twilight-princess/gamecube/source.js';
import { twilightPrincessPack } from './twilight-princess/pack.js';

const plugin: PluginModule = {
    id: 'twilight-princess',
    packs: [twilightPrincessPack],
    /* each way of playing it is a source of its own over the same state (state.ts) */
    sources: [dusklightSource, gamecubeSource],
};
export default plugin;
