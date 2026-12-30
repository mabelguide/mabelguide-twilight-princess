import { themeFromSeeds, type CounterRowCell, type GamePack, type GameState } from '@mabelguide/sdk';
import { GAME_ID } from './game-id.js';
import { CATEGORY_LIST, pinRules } from './pin-categories.js';
import { collectibles, collectionCounters } from './collection.js';
import { BAG_SLOTS, bagCount } from './items.js';
import { inventoryItems, inventoryLayouts } from './inventory.js';
import {
    CHESTS_SET,
    DUNGEON_BITS,
    DUNGEON_SET,
    DUNGEONS_SET,
    EVENTS_SET,
    GOT_SET,
    LETTERS_SET,
    RELICS_SET,
    SWITCHES_SET,
    VISITED_SET,
} from './save-flags.js';
import { manual, reference } from './guide/manual.js';
import { sideMissions, sideSections } from './side/missions.js';
import { walkthrough } from './story/walkthrough.js';

/* what the AI is told of the moment; a place's own name comes from the core */
function describeState(state: GameState): string[] {
    const { hearts, heartsMax, rupees } = state.counters ?? {};
    if (hearts === undefined || heartsMax === undefined || rupees === undefined) return [];
    return [`${hearts} of ${heartsMax} hearts`, `${rupees} rupees`];
}

/** What is found of the dungeon Link is in; left out of the row anywhere else. */
const held = (id: string, label: string, mask: number): CounterRowCell => ({
    kind: 'held',
    id,
    label,
    icon: id,
    held: { bit: { set: DUNGEON_SET, index: 0, mask } },
});

export const twilightPrincessPack: GamePack = {
    id: GAME_ID,
    title: 'The Legend of Zelda: Twilight Princess',
    world: { unitsPerMeter: 100 },
    /* the title screen's dusk: its brown dark, its gold, its amber sky */
    theme: {
        ...themeFromSeeds({ base: '#1a1712', accent: '#e0b64a', page: ['#d8c69a', '#9c8860'] }),
        tabTitles: { reference: 'Manual' },
    },
    catalogue: {
        items: inventoryItems(),
        counters: [
            { id: 'hearts', label: 'Hearts', role: 'health', max: 'heartsMax' },
            { id: 'heartsMax', label: 'Heart containers' },
            { id: 'heartPieces', label: 'Pieces to the next heart', max: 5, icon: 'heart-piece', amount: true },
            { id: 'rupees', label: 'Rupees', icon: 'wallet', amount: true },
            { id: 'arrows', label: 'Arrows', amount: true },
            { id: 'seeds', label: 'Slingshot seeds', amount: true },
            ...BAG_SLOTS.map((_, i) => ({ id: bagCount(i + 1), label: `Bomb Bag ${i + 1}`, amount: true as const })),
            { id: 'oil', label: 'Lantern oil', icon: 'lantern-oil', format: 'percent', amount: true },
            { id: 'smallKeys', label: 'Small Keys', role: 'keys', icon: 'small-key', amount: true },
            ...collectionCounters(),
        ],
        counterRow: [
            { kind: 'count', counter: 'smallKeys' },
            held('dungeon-map', 'Dungeon Map', DUNGEON_BITS.map),
            held('compass', 'Compass', DUNGEON_BITS.compass),
            held('big-key', 'Big Key', DUNGEON_BITS.bigKey),
        ],
        flagSets: [
            CHESTS_SET,
            GOT_SET,
            LETTERS_SET,
            EVENTS_SET,
            DUNGEON_SET,
            DUNGEONS_SET,
            VISITED_SET,
            RELICS_SET,
            SWITCHES_SET,
        ],
        /* a game state's variant is 'unknown', which isn't one of these, when nothing says */
        variants: [
            { id: 'vanilla', label: 'The original' },
            { id: 'randomizer', label: 'Randomizer', shuffled: true },
        ],
        inventoryLayouts: inventoryLayouts(),
        missions: sideMissions,
        missionSections: sideSections,
        walkthrough,
        collectibles: collectibles(),
        reference,
        manual,
        chips: [],
        pinRules: pinRules(),
        pinCategories: CATEGORY_LIST,
    },
    describeState,
};
