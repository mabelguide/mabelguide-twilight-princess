import type { PinCategory, PinRule } from '@mabelguide/sdk';
import { BUG_SPOTS, bugPinId } from './side/bugs.js';
import { HEARTS, heartPinId } from './side/hearts.js';
import { POES, poePinId } from './side/poes.js';

export const PIN_CATEGORIES = {
    chests: 'chests',
    exits: 'exits',
    doors: 'doors',
    /* Next's own marks, by what stands there */
    story: 'story',
    storyFights: 'story-fights',
    storyThings: 'story-things',
    /* the core's own word: it draws a boss's red ring and skull by it */
    bosses: 'bosses',
    hearts: 'hearts',
    bugs: 'bugs',
    poes: 'poes',
    wolves: 'wolves',
} as const;

export const CATEGORY_LIST: PinCategory[] = [
    { id: PIN_CATEGORIES.chests, label: 'Chests', shownByDefault: true, icon: 'item', doneWord: 'Opened' },
    { id: PIN_CATEGORIES.exits, label: 'Ways out', shownByDefault: true, icon: 'exit' },
    { id: PIN_CATEGORIES.doors, label: 'Doors', shownByDefault: true, icon: 'door' },
    { id: PIN_CATEGORIES.story, label: 'Next: someone to see', shownByDefault: true, icon: 'npc' },
    { id: PIN_CATEGORIES.storyFights, label: 'Next: a fight', shownByDefault: true, icon: 'enemy' },
    { id: PIN_CATEGORIES.bosses, label: 'Next: a boss', shownByDefault: true, icon: 'enemy' },
    { id: PIN_CATEGORIES.storyThings, label: 'Next: a thing', shownByDefault: true, icon: 'switch' },
    { id: PIN_CATEGORIES.hearts, label: 'Pieces of Heart', shownByDefault: true, icon: 'health', doneWord: 'Collected' },
    { id: PIN_CATEGORIES.bugs, label: 'Golden Bugs', shownByDefault: true, icon: 'bonus', doneWord: 'Found' },
    { id: PIN_CATEGORIES.poes, label: 'Poes', shownByDefault: true, icon: 'enemy', doneWord: 'Beaten' },
    { id: PIN_CATEGORIES.wolves, label: 'Howling stones and wolves', shownByDefault: true, icon: 'secret', doneWord: 'Found' },
];

const pictured = (icon: string, ids: string[]): PinRule => ({ id: `picture-${icon}`, match: { ids }, icon });

/** The game's own picture for a pin of a thing it has one of. */
export const pinRules = (): PinRule[] => [
    pictured('small-key', ['goal_camp-key']),
    pictured('ordon-sword', ['goal_take-sword']),
    pictured('ordon-shield', ['goal_take-shield']),
    pictured('master-sword', ['goal_master-sword']),
    pictured('heart-piece', HEARTS.filter(h => 'loose' in h.at).map(heartPinId)),
    pictured('poe-soul', POES.map(p => poePinId(p.at[0], p.at[1]))),
    ...Object.keys(BUG_SPOTS).map(id => pictured(`bug-${id}`, [bugPinId(id)])),
];
