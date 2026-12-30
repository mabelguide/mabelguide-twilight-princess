import type { PluginAssetsModule } from '@mabelguide/sdk/plugin';
import { GAME_ID } from './twilight-princess/game-id.js';
import { twilightPrincessExtractor } from './twilight-princess/tools/assets.js';

const assets: PluginAssetsModule = {
    id: 'twilight-princess',
    extractors: new Map([[GAME_ID, twilightPrincessExtractor]]),
};
export default assets;
