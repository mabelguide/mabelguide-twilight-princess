/*! Derived from zeldaret/tp (CC0-1.0): which fields the item wheel and the collection screen read (d_save.cpp, d_menu_collect.cpp) */
import type { Bytes, CatalogueItem, CatalogueLayout, CatalogueSlot } from '@mabelguide/sdk';
import {
    BAG_CONTENTS,
    BAG_SLOTS,
    bagCount,
    bagId,
    BOTTLE_CONTENTS,
    BOTTLE_SLOTS,
    bottleId,
    CARRIED,
    CLOTHES,
    type Contents,
    EMPTY_BAGS,
    EMPTY_BOTTLE,
    EQUIPMENT,
    EVENTS,
    FUSED_SHADOWS,
    GOT,
    inside,
    MIRROR_SHARDS,
    NO_ITEM,
    QUIVERS,
    RANCH_CLOTHES,
    SLOTS,
    UPGRADES,
    WALLETS,
    WOODEN_SWORD,
} from './items.js';
import { SAVE } from './save-block.js';

/* The Items page: what the save says Link holds, and how the page lays it out. */

export interface Inventory {
    readonly inventory: string[];
    /** what a slot holding a number this doesn't know may be: neither held nor missing */
    readonly inventoryUnread: string[];
}

/* bottle and bag numbers, as the player counts them */
const numbersOf = (slots: readonly number[]): Array<{ n: number; slot: number }> =>
    slots.map((slot, i) => ({ n: i + 1, slot }));

const GOT_BITS = 32;
const hasGot = (save: Bytes, itemNo: number): boolean =>
    ((save.readUInt32BE(SAVE.gotItems + Math.floor(itemNo / GOT_BITS) * 4) >>> (itemNo % GOT_BITS)) & 1) === 1;
const isEventSet = (save: Bytes, no: number): boolean =>
    (save.readUInt8(SAVE.events + (no >> 8)) & no & 0xff) !== 0;

const NOTHING: Inventory = { inventory: [], inventoryUnread: [] };
const holding = (inventory: readonly string[]): Inventory => ({ inventory: [...inventory], inventoryUnread: [] });

/** A slot that holds a bottle or a bag, and what is in it. */
function holderSlot(
    no: number,
    { id, empty, kinds }: { id: string; empty: readonly number[]; kinds: readonly Contents[] },
): Inventory {
    if (no === NO_ITEM) return NOTHING;
    if (empty.includes(no)) return holding([id]);
    const what = kinds.find(k => k.nos.includes(no));
    return what
        ? holding([id, inside(id, what)])
        : { inventory: [id], inventoryUnread: kinds.map(k => inside(id, k)) };
}

function slotsHeld(save: Bytes): Inventory[] {
    const at = (slot: number): number => save.readUInt8(SAVE.slots + slot);
    const own = [...SLOTS].map(([slot, holds]): Inventory => {
        const no = at(slot);
        if (no === NO_ITEM) return NOTHING;
        const ids = holds[no];
        return ids
            ? holding(ids)
            : { inventory: [], inventoryUnread: [...new Set(Object.values(holds).flat())] };
    });
    const bottles = numbersOf(BOTTLE_SLOTS).map(({ n, slot }) =>
        holderSlot(at(slot), { id: bottleId(n), empty: [EMPTY_BOTTLE], kinds: BOTTLE_CONTENTS }),
    );
    const bags = numbersOf(BAG_SLOTS).map(({ n, slot }) =>
        holderSlot(at(slot), { id: bagId(n), empty: EMPTY_BAGS, kinds: BAG_CONTENTS }),
    );
    return [...own, ...bottles, ...bags];
}

function equipmentHeld(save: Bytes): string[] {
    const got = (ids: Readonly<Record<string, number>>): string[] =>
        Object.entries(ids).flatMap(([id, no]) => (hasGot(save, no) ? [id] : []));
    const hasWoodenSword = hasGot(save, WOODEN_SWORD) && !isEventSet(save, EVENTS.woodenSwordGiven);
    return [
        ...(hasWoodenSword ? ['wooden-sword'] : []),
        ...got(GOT),
        ...(save.readUInt8(SAVE.clothes) === RANCH_CLOTHES ? [] : got(CLOTHES)),
        ...(isEventSet(save, EVENTS.shadowCrystal) ? ['shadow-crystal'] : []),
    ];
}

const piecesHeld = (pieces: readonly CatalogueItem[], bits: number): string[] =>
    pieces.filter((_, i) => (bits >> i) & 1).map(p => p.id);

export function inventoryOf(save: Bytes): Inventory {
    const slots = slotsHeld(save);
    const carried = slots.flatMap(s => s.inventory);
    const arrowsMax = save.readUInt8(SAVE.arrowsMax);
    const wallet = WALLETS[save.readUInt8(SAVE.wallet)];
    const unread = slots.flatMap(s => s.inventoryUnread).filter(id => !carried.includes(id));
    return {
        inventory: [
            ...carried,
            ...equipmentHeld(save),
            ...(wallet ? [wallet] : []),
            ...(carried.includes('bow') ? QUIVERS.filter(q => arrowsMax >= q.arrows).map(q => q.id) : []),
            ...piecesHeld(FUSED_SHADOWS, save.readUInt8(SAVE.fusedShadows)),
            ...piecesHeld(MIRROR_SHARDS, save.readUInt8(SAVE.mirrorShards)),
        ],
        inventoryUnread: [...unread, ...(wallet ? [] : WALLETS)],
    };
}

const holderItems = (
    id: string,
    { label, short, icon, kinds, count }: { label: string; short: string; icon: string; kinds: readonly Contents[]; count?: string },
): CatalogueItem[] => [
    { id, label, short, icon, category: 'holder' },
    ...kinds.map(k => ({
        id: inside(id, k),
        label: k.label,
        short: k.short,
        icon: k.id,
        category: 'holder',
        ...(count ? { count } : {}),
    })),
];

export const inventoryItems = (): CatalogueItem[] => [
    ...CARRIED,
    ...numbersOf(BOTTLE_SLOTS).flatMap(({ n }) =>
        holderItems(bottleId(n), { label: `Bottle ${n}`, short: 'Btl', icon: 'empty-bottle', kinds: BOTTLE_CONTENTS }),
    ),
    ...numbersOf(BAG_SLOTS).flatMap(({ n }) =>
        holderItems(bagId(n), { label: `Bomb Bag ${n}`, short: 'Bag', icon: 'bomb-bag', kinds: BAG_CONTENTS, count: bagCount(n) }),
    ),
    ...EQUIPMENT,
    ...UPGRADES,
    ...FUSED_SHADOWS,
    ...MIRROR_SHARDS,
];

const holderChain = (id: string, kinds: readonly Contents[]): CatalogueSlot => ({
    chain: [id, ...kinds.map(k => inside(id, k))],
});
/** The pieces of a thing the story tells of: not even its title shows before the first is held. */
const piecesGrid = (
    id: string,
    title: string,
    pieces: readonly CatalogueItem[],
    slots: CatalogueSlot[] = pieces.map(p => p.id),
): CatalogueLayout => ({
    kind: 'slotGrid',
    id,
    title,
    columns: 4,
    slots,
    revealWhen: { any: pieces.map(p => ({ has: p.id })) },
});
/* the story speaks of three until it hands over the fourth: no gap tells of it before */
const fusedShadowSlots = FUSED_SHADOWS.map(({ id }, i) => (i < 3 ? id : { id, when: { has: id } }));

export const inventoryLayouts = (): CatalogueLayout[] => [
    { kind: 'counters', id: 'link', title: 'Link', counters: ['heartPieces', 'rupees', 'oil'] },
    {
        /* in the item wheel's own order */
        kind: 'slotGrid',
        id: 'items',
        title: 'Items',
        columns: 6,
        slots: [
            { chain: ['clawshot', 'double-clawshots'] },
            'dominion-rod',
            'ball-and-chain',
            'spinner',
            'bow',
            'iron-boots',
            'gale-boomerang',
            'lantern',
            'slingshot',
            'fishing-rod',
            'coral-earring',
            'hawkeye',
            ...numbersOf(BAG_SLOTS).map(({ n }) => holderChain(bagId(n), BAG_CONTENTS)),
            ...numbersOf(BOTTLE_SLOTS).map(({ n }) => holderChain(bottleId(n), BOTTLE_CONTENTS)),
            { chain: ['aurus-memo', 'asheis-sketch'] },
            { chain: ['ooccoos-note', 'ooccoo', 'ooccoo-jr'] },
            { chain: ['ancient-sky-book', 'filled-sky-book'] },
            { chain: ['renados-letter', 'invoice', 'wooden-statue', 'ilias-charm', 'horse-call'] },
        ],
    },
    {
        kind: 'slotGrid',
        id: 'equipment',
        title: 'Equipment',
        columns: 4,
        slots: [
            { chain: ['wooden-sword', 'ordon-sword'] },
            { chain: ['master-sword', 'light-sword'] },
            { chain: ['ordon-shield', 'wooden-shield'] },
            'hylian-shield',
            'heros-clothes',
            'zora-armor',
            'magic-armor',
            'shadow-crystal',
        ],
    },
    {
        kind: 'slotGrid',
        id: 'upgrades',
        title: 'Upgrades',
        columns: 3,
        slots: [
            { chain: ['wallet', 'big-wallet', 'giant-wallet'] },
            { chain: ['quiver', 'big-quiver', 'giant-quiver'] },
            'giant-bomb-bag',
        ],
    },
    piecesGrid('fused-shadows', 'Fused Shadows', FUSED_SHADOWS, fusedShadowSlots),
    piecesGrid('mirror-shards', 'Mirror Shards', MIRROR_SHARDS),
    {
        kind: 'counters',
        id: 'collection',
        title: 'Collection',
        counters: ['heartPiecesFound', 'poeSouls', 'goldenBugs', 'bugsGiven', 'hiddenSkills', 'letters', 'fishKinds'],
    },
];
