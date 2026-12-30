/*! Derived from zeldaret/tp (CC0-1.0): item numbers (d_item_data.h), the slot each is kept in (d_item.cpp), the order the item wheel lists them in (d_save.cpp's setLineUpItem) and the story flags (d_save.h) */
import type { CatalogueItem } from '@mabelguide/sdk';

/*
 * What Link can carry, by the numbers the save holds. Names are the things' own; nothing here says
 * where any of them is found, so all of it holds for a shuffled game too.
 */

/** dItemNo_NONE_e: an empty slot */
export const NO_ITEM = 0xff;

type Item = CatalogueItem;
const item = (id: string, label: string, short: string, more: Partial<Item> = {}): Item => ({
    id,
    label,
    short,
    category: 'item',
    icon: id,
    ...more,
});

/** The things kept in a slot of their own. */
export const CARRIED: readonly Item[] = [
    item('clawshot', 'Clawshot', 'Claw'),
    item('double-clawshots', 'Double Clawshots', '2Cl'),
    item('dominion-rod', 'Dominion Rod', 'Rod'),
    item('ball-and-chain', 'Ball and Chain', 'Ball'),
    item('spinner', 'Spinner', 'Spin'),
    item('bow', "Hero's Bow", 'Bow', { count: 'arrows' }),
    item('iron-boots', 'Iron Boots', 'Iron'),
    item('gale-boomerang', 'Gale Boomerang', 'Gale'),
    item('lantern', 'Lantern', 'Lan'),
    item('slingshot', 'Slingshot', 'Sling', { count: 'seeds' }),
    item('fishing-rod', 'Fishing Rod', 'Fish'),
    item('coral-earring', 'Coral Earring', 'Coral'),
    item('hawkeye', 'Hawkeye', 'Eye'),
    item('aurus-memo', "Auru's Memo", 'Memo', { icon: 'note' }),
    item('asheis-sketch', "Ashei's Sketch", 'Skt', { icon: 'note' }),
    item('ooccoos-note', "Ooccoo's Note", 'Note', { icon: 'note' }),
    item('ooccoo', 'Ooccoo', 'Ooc'),
    item('ooccoo-jr', 'Ooccoo Jr.', 'Jr'),
    item('ancient-sky-book', 'Ancient Sky Book', 'Sky', { icon: 'sky-book' }),
    item('filled-sky-book', 'Filled Sky Book', 'Sky', { icon: 'sky-book' }),
    item('renados-letter', "Renado's Letter", 'Let', { icon: 'letter' }),
    item('invoice', 'Invoice', 'Inv'),
    item('wooden-statue', 'Wooden Statue', 'Stat'),
    item('ilias-charm', "Ilia's Charm", 'Chrm'),
    item('horse-call', 'Horse Call', 'Call', { icon: 'ilias-charm' }),
];

/** What each of the save's slots may hold: item number → the ids it stands for. */
export const SLOTS = new Map<number, Readonly<Record<number, readonly string[]>>>([
    [0, { 0x40: ['gale-boomerang'] }],
    [1, { 0x48: ['lantern'] }],
    [2, { 0x41: ['spinner'] }],
    [3, { 0x45: ['iron-boots'] }],
    [4, { 0x43: ['bow'] }],
    [5, { 0x3e: ['hawkeye'] }],
    [6, { 0x42: ['ball-and-chain'] }],
    [8, { 0x46: ['dominion-rod'] }],
    [9, { 0x44: ['clawshot'] }],
    /* the pair: getting it empties the first one's slot (d_item.cpp), and what one does two do */
    [10, { 0x47: ['clawshot', 'double-clawshots'] }],
    [18, { 0x25: ['ooccoo'], 0xec: ['ooccoo'], 0x27: ['ooccoo-jr'], 0x2d: ['ooccoos-note'] }],
    [19, { 0x90: ['aurus-memo'], 0x91: ['asheis-sketch'] }],
    /* one number for the rod with whatever is on it */
    [
        20,
        {
            0x3d: ['coral-earring'],
            0x4a: ['fishing-rod'],
            0x5b: ['fishing-rod'],
            0x5c: ['fishing-rod', 'coral-earring'],
            0x5d: ['fishing-rod'],
            0x5e: ['fishing-rod', 'coral-earring'],
            0x5f: ['fishing-rod', 'coral-earring'],
        },
    ],
    [
        21,
        {
            0x80: ['renados-letter'],
            0x81: ['invoice'],
            0x82: ['wooden-statue'],
            0x83: ['ilias-charm'],
            0x84: ['horse-call'],
        },
    ],
    [22, { 0xe9: ['ancient-sky-book'], 0xea: ['ancient-sky-book'], 0xeb: ['filled-sky-book'] }],
    [23, { 0x4b: ['slingshot'] }],
]);

export interface Contents {
    readonly id: string;
    readonly label: string;
    readonly short: string;
    /** the numbers the save has for it */
    readonly nos: readonly number[];
}
const contents = (id: string, label: string, short: string, ...nos: number[]): Contents => ({
    id,
    label,
    short,
    nos,
});

export const BOTTLE_SLOTS = [11, 12, 13, 14] as const;
export const EMPTY_BOTTLE = 0x60;
export const BOTTLE_CONTENTS: readonly Contents[] = [
    contents('red-potion', 'Red Potion', 'Red', 0x61, 0x69),
    contents('magic-potion', 'Magic Potion', 'Mag', 0x62),
    contents('blue-potion', 'Blue Potion', 'Blue', 0x63),
    contents('milk', 'Milk', 'Milk', 0x64),
    contents('half-milk', 'Milk (half)', 'Mk½', 0x65),
    contents('lantern-oil', 'Lantern Oil', 'Oil', 0x66, 0x68, 0x9d),
    /* not "Water": the app holds back any text that names a thing not found yet */
    contents('water', 'Bottled Water', 'Wtr', 0x67),
    contents('hot-springwater', 'Hot Springwater', 'Hot', 0x6b, 0x6d),
    contents('nasty-soup', 'Nasty Soup', 'Soup', 0x6a),
    contents('simple-soup', 'Simple Soup', 'Soup', 0x7d),
    contents('good-soup', 'Good Soup', 'Soup', 0x7e),
    contents('superb-soup', 'Superb Soup', 'Soup', 0x7f),
    contents('fairy', 'Fairy', 'Fry', 0x6c),
    contents('fairys-tears', "Great Fairy's Tears", 'Tear', 0x73, 0x75),
    contents('worm', 'Worm', 'Worm', 0x74),
    contents('bee-larva', 'Bee Larva', 'Bee', 0x76, 0x9e),
    contents('rare-chu-jelly', 'Rare Chu Jelly', 'Rare', 0x77),
    contents('red-chu-jelly', 'Red Chu Jelly', 'RCh', 0x78),
    contents('blue-chu-jelly', 'Blue Chu Jelly', 'BCh', 0x79),
    contents('green-chu-jelly', 'Green Chu Jelly', 'GCh', 0x7a),
    contents('yellow-chu-jelly', 'Yellow Chu Jelly', 'YCh', 0x7b),
    contents('purple-chu-jelly', 'Purple Chu Jelly', 'PCh', 0x7c),
    contents('black-chu-jelly', 'Black Chu Jelly', 'Blk', 0x9f),
];

export const BAG_SLOTS = [15, 16, 17] as const;
export const EMPTY_BAGS: readonly number[] = [0x50, 0x51];
export const BAG_CONTENTS: readonly Contents[] = [
    contents('bombs', 'Bombs', 'Bmb', 0x70),
    contents('water-bombs', 'Water Bombs', 'WBm', 0x71),
    contents('bomblings', 'Bomblings', 'Blg', 0x72),
];

export const bottleId = (n: number): string => `bottle-${n}`;
export const bagId = (n: number): string => `bomb-bag-${n}`;
/** the counter of what a bag holds */
export const bagCount = (n: number): string => `bombs${n}`;
export const inside = (holder: string, what: Contents): string => `${holder}-${what.id}`;

/** What the collection screen shows by an item number's own bit. */
export const GOT = {
    'ordon-sword': 0x28,
    'master-sword': 0x29,
    'light-sword': 0x49,
    'ordon-shield': 0x2a,
    'wooden-shield': 0x2b,
    'hylian-shield': 0x2c,
    'giant-bomb-bag': 0x4f,
} as const;
/** The clothes, which that screen leaves out while Link wears his own. */
export const CLOTHES = { 'heros-clothes': 0x2f, 'zora-armor': 0x31, 'magic-armor': 0x30 } as const;
export const RANCH_CLOTHES = 0x2e;
export const WOODEN_SWORD = 0x3f;

/** Story flags, by the game's own numbers. */
export const EVENTS = {
    /** the wooden sword given away */
    woodenSwordGiven: 0x0302,
    shadowCrystal: 0x0d04,
    metAgitha: 0x1501,
} as const;

const equipment = (id: string, label: string, short: string, icon = id): Item =>
    item(id, label, short, { category: 'equipment', icon });
export const EQUIPMENT: readonly Item[] = [
    equipment('wooden-sword', 'Wooden Sword', 'Wood'),
    equipment('ordon-sword', 'Ordon Sword', 'Ord'),
    equipment('master-sword', 'Master Sword', 'Mst'),
    equipment('light-sword', 'Master Sword, filled with light', 'Lgt', 'master-sword'),
    equipment('ordon-shield', 'Ordon Shield', 'OSh'),
    equipment('wooden-shield', 'Wooden Shield', 'WSh'),
    equipment('hylian-shield', 'Hylian Shield', 'HSh'),
    equipment('heros-clothes', "Hero's Clothes", 'Hero'),
    equipment('zora-armor', 'Zora Armor', 'Zora'),
    equipment('magic-armor', 'Magic Armor', 'MArm'),
    /* the game has no flat picture of it */
    { id: 'shadow-crystal', label: 'Shadow Crystal', short: 'Crystal', category: 'equipment' },
];

/** Each size of the wallet, and the quiver's with the arrows it holds. */
export const WALLETS = ['wallet', 'big-wallet', 'giant-wallet'] as const;
export const QUIVERS = [
    { id: 'quiver', arrows: 30 },
    { id: 'big-quiver', arrows: 60 },
    { id: 'giant-quiver', arrows: 100 },
] as const;
const upgrade = (id: string, label: string, short: string): Item => item(id, label, short, { category: 'upgrade' });
export const UPGRADES: readonly Item[] = [
    upgrade('wallet', 'Wallet', 'Wal'),
    upgrade('big-wallet', 'Big Wallet', 'Wal'),
    upgrade('giant-wallet', 'Giant Wallet', 'Wal'),
    upgrade('quiver', 'Quiver', '30'),
    upgrade('big-quiver', 'Big Quiver', '60'),
    upgrade('giant-quiver', 'Giant Quiver', '100'),
    upgrade('giant-bomb-bag', 'Giant Bomb Bag', 'x2'),
];

/* models in the game's own menu, so no picture to build */
const piece = (kind: string, label: string, short: string, n: number): Item => ({
    id: `${kind}-${n}`,
    label: `${label} ${n}`,
    short: `${short}${n}`,
    category: 'quest',
});
export const PIECES = [1, 2, 3, 4] as const;
export const FUSED_SHADOWS = PIECES.map(n => piece('fused-shadow', 'Fused Shadow', 'Shadow ', n));
export const MIRROR_SHARDS = PIECES.map(n => piece('mirror-shard', 'Mirror Shard', 'Shard ', n));
