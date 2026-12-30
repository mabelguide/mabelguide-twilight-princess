import {
    evaluate,
    getCollectibleStatus,
    slotItemIds,
    type CatalogueItem,
    type CollectibleSet,
    type GameState,
} from '@mabelguide/sdk';
import { describe, expect, it } from 'vitest';
import { collectibles } from './collection.js';
import { FakeDusklight, LINUX_204, PLAYING, type FakeState } from './dusklight/fake-game.fixtures.js';
import { dusklightSource } from './dusklight/source.js';
import { BOTTLE_ICONS, PLAIN_ICONS } from './icons.js';
import { EVENTS, SLOTS } from './items.js';
import { twilightPrincessPack } from './pack.js';
import { SAVE, STAGE_BITS } from './save-block.js';

/* What the save holds, as the Items page says it: through the made-up game, byte by byte. */

const read = (change: Partial<FakeState> = {}): GameState => {
    const state = dusklightSource.createSession(new FakeDusklight(LINUX_204, { ...PLAYING, ...change }).memory)?.poll();
    if (!state) throw new Error('the made-up game was not read');
    return state;
};
const withSave = (fillSave: (v: DataView) => void): GameState => read({ fillSave });
const inventory = (fill: (v: DataView) => void): string[] => withSave(fill).inventory ?? [];
const slot = (no: number, holds: number) => (v: DataView) => v.setUint8(SAVE.slots + no, holds);
const got = (itemNo: number) => (v: DataView) => {
    const at = SAVE.gotItems + (itemNo >> 5) * 4;
    v.setUint32(at, (v.getUint32(at) | (1 << (itemNo & 31))) >>> 0);
};
const event = (no: number) => (v: DataView) => {
    const at = SAVE.events + (no >> 8);
    v.setUint8(at, v.getUint8(at) | (no & 0xff));
};
const both = (...fills: Array<(v: DataView) => void>) => (v: DataView) => fills.forEach(f => f(v));

const { catalogue } = twilightPrincessPack;
const itemIds = new Set(catalogue.items.map(i => i.id));

describe('TP-10: what Link carries', () => {
    it('is a wallet alone in a new game: every slot is empty', () => {
        expect(read()).toMatchObject({ inventory: ['wallet'], inventoryUnread: [] });
    });

    it.each([...SLOTS].flatMap(([no, holds]) => Object.entries(holds).map(([n, ids]) => [no, Number(n), ids] as const)))(
        'slot %i holding %i is %j',
        (no, itemNo, ids) => {
            const state = withSave(slot(no, itemNo));
            const held = new Set(state.inventory);
            expect(state.inventoryUnread).toEqual([]);
            expect([...held].filter(id => id !== 'wallet').sort()).toEqual([...ids].sort());
            for (const id of ids) expect(itemIds.has(id), id).toBe(true);
        },
    );

    it('has the Clawshot still when the second has taken it out of its slot, and draws the pair', () => {
        const state = withSave(both(slot(9, 0xff), slot(10, 0x47)));
        expect(state.inventory).toEqual(['clawshot', 'double-clawshots', 'wallet']);
        const chains = catalogue.inventoryLayouts.flatMap(l =>
            l.kind === 'slotGrid' ? l.slots.flatMap(s => (typeof s === 'object' && 'chain' in s ? [s.chain] : [])) : [],
        );
        const drawn = chains.find(c => c.includes('clawshot'))?.filter(id => state.inventory?.includes(id)).at(-1);
        expect(drawn).toBe('double-clawshots');
    });

    it('does not call a thing unread that another slot holds', () => {
        const state = withSave(both(slot(9, 0x44), slot(10, 0x99)));
        expect(state.inventory).toEqual(['clawshot', 'wallet']);
        expect(state.inventoryUnread).toEqual(['double-clawshots']);
    });

    it('says neither held nor missing of a slot with a number it does not know, and reads the rest', () => {
        const state = withSave(both(slot(0, 0x99), slot(1, 0x48), slot(12, 0x99)));
        expect(state.inventory).toEqual(['lantern', 'bottle-2', 'wallet']);
        expect(state.inventoryUnread).toContain('gale-boomerang');
        expect(state.inventoryUnread).toContain('bottle-2-milk');
        expect(state.inventoryUnread).not.toContain('bottle-1-milk');
    });

    it('is a bottle and what is in it, a bag and how many bombs', () => {
        expect(inventory(slot(11, 0x60))).toEqual(['bottle-1', 'wallet']);
        expect(inventory(slot(14, 0x9d))).toEqual(['bottle-4', 'bottle-4-lantern-oil', 'wallet']);
        expect(inventory(slot(15, 0x50))).toEqual(['bomb-bag-1', 'wallet']);
        const state = withSave(both(slot(16, 0x71), v => v.setUint8(SAVE.bombs + 1, 12)));
        expect(state.inventory).toEqual(['bomb-bag-2', 'bomb-bag-2-water-bombs', 'wallet']);
        expect(state.counters).toMatchObject({ bombs1: 0, bombs2: 12, bombs3: 0 });
        expect(catalogue.items.find(i => i.id === 'bomb-bag-2-water-bombs')?.count).toBe('bombs2');
    });

    it.each([
        ['ordon-sword', 0x28],
        ['master-sword', 0x29],
        ['ordon-shield', 0x2a],
        ['wooden-shield', 0x2b],
        ['hylian-shield', 0x2c],
        ['heros-clothes', 0x2f],
        ['magic-armor', 0x30],
        ['zora-armor', 0x31],
        ['wooden-sword', 0x3f],
        ['light-sword', 0x49],
        ['giant-bomb-bag', 0x4f],
    ])('%s goes by its own bit, %i', (id, itemNo) => {
        expect(inventory(got(itemNo))).toEqual([id, 'wallet']);
    });

    it('takes back the wooden sword once it is given away, and the clothes while Link wears his own', () => {
        expect(inventory(both(got(0x3f), event(EVENTS.woodenSwordGiven)))).toEqual(['wallet']);
        const ranch = both(got(0x2f), got(0x31), v => v.setUint8(SAVE.clothes, 0x2e));
        expect(inventory(ranch)).toEqual(['wallet']);
    });

    it('has the size of the wallet and of the quiver, the quiver with the bow only', () => {
        const tier = (n: number) => (v: DataView) => v.setUint8(SAVE.wallet, n);
        expect(inventory(tier(2))).toEqual(['giant-wallet']);
        expect(withSave(tier(3))).toMatchObject({ inventory: [], inventoryUnread: ['wallet', 'big-wallet', 'giant-wallet'] });
        const arrows = (v: DataView) => v.setUint8(SAVE.arrowsMax, 60);
        expect(inventory(arrows)).toEqual(['wallet']);
        expect(inventory(both(arrows, slot(4, 0x43)))).toEqual(['bow', 'wallet', 'quiver', 'big-quiver']);
    });

    it('has each piece of the two things the story gathers, and the crystal, by its bit', () => {
        for (const i of [0, 1, 2, 3]) {
            expect(inventory(v => v.setUint8(SAVE.fusedShadows, 1 << i))).toEqual(['wallet', `fused-shadow-${i + 1}`]);
            expect(inventory(v => v.setUint8(SAVE.mirrorShards, 1 << i))).toEqual(['wallet', `mirror-shard-${i + 1}`]);
        }
        expect(inventory(event(EVENTS.shadowCrystal))).toEqual(['shadow-crystal', 'wallet']);
    });

    it('counts hearts, pieces, arrows, seeds, oil and Poe souls', () => {
        const state = withSave(
            both(
                v => v.setUint8(SAVE.arrows, 25),
                v => v.setUint8(SAVE.seeds, 31),
                v => v.setUint8(SAVE.poeSouls, 7),
                v => v.setUint16(SAVE.maxOil, 21600),
                v => v.setUint16(SAVE.oil, 5400),
            ),
        );
        expect(state.counters).toMatchObject({ heartsMax: 3, heartPieces: 2, arrows: 25, seeds: 31, poeSouls: 7, oil: 0.25 });
        expect(read().counters?.oil).toBe(0);
    });
});

describe('TP-11: the dungeon Link is in', () => {
    const found = (v: DataView) => {
        v.setUint8(STAGE_BITS.keys, 2);
        v.setUint8(STAGE_BITS.dungeonItems, 0b101);
    };
    const row = (state: GameState) =>
        catalogue.counterRow?.flatMap(c => (c.kind === 'held' ? [evaluate(c.held, state)] : []));
    it('has its keys, map, compass and big key, from the stage’s own copy', () => {
        const state = read({ fillStage: found });
        expect(state.counters?.smallKeys).toBe(2);
        expect(row(state)).toEqual(['met', 'unmet', 'met']);
    });
    it('is left out anywhere else, but for a key in hand', () => {
        const link = { ...PLAYING.link!, room: 0 };
        const outside = { stage: 'F_SP103', stayRoom: 0, link };
        expect(read(outside).counters?.smallKeys).toBeUndefined();
        const state = read({ ...outside, fillStage: found });
        expect(state.counters?.smallKeys).toBe(2);
        expect(row(state)).toEqual(['unknown', 'unknown', 'unknown']);
    });
});

describe('TP-12: the collections', () => {
    const ticked = (state: GameState) =>
        catalogue.collectibles.flatMap(s =>
            rowsIn(s, state).filter(e => getCollectibleStatus(e, state) === 'collected').map(e => `${s.id}/${e.id}`),
        );
    /* a row told two ways is there once in each kind of game */
    const rowsIn = (s: CollectibleSet, state: GameState) =>
        (s.entries ?? []).filter(e => !e.when || evaluate(e.when, state) === 'met');
    const letter = (no: number) => (v: DataView) => {
        const at = SAVE.letters + (no >> 5) * 4;
        v.setUint32(at, (v.getUint32(at) | (1 << (no & 31))) >>> 0);
    };
    const fish = (no: number) => (v: DataView) => v.setUint16(SAVE.fish + no * 2, 3);

    it('tick nothing in a new game, and every row is known', () => {
        const state = read();
        expect(ticked(state)).toEqual([]);
        expect(state.counters).toMatchObject({ goldenBugs: 0, bugsGiven: 0, hiddenSkills: 0, letters: 0, fishKinds: 0 });
        for (const s of catalogue.collectibles)
            for (const e of rowsIn(s, state)) expect(getCollectibleStatus(e, state), e.id).not.toBe('untracked');
    });

    it.each([
        ['golden-bugs/ant-male', got(0xd4), 'goldenBugs'],
        ['golden-bugs/dayfly-female', got(0xd7), 'goldenBugs'],
        ['golden-bugs/beetle-male', got(0xc0), 'goldenBugs'],
        ['bugs-given/ant-female', event(0x3480), 'bugsGiven'],
        ['bugs-given/stag-beetle-male', event(0x3101), 'bugsGiven'],
        ['hidden-skills/ending-blow', event(0x2904), 'hiddenSkills'],
        ['hidden-skills/great-spin', event(0x2a20), 'hiddenSkills'],
        ['letters/renado', letter(0), 'letters'],
        ['letters/ooccoo', letter(1), 'letters'],
        ['letters/ooccoo', letter(2), 'letters'],
        ['letters/yeta', letter(15), 'letters'],
        ['fish/bass', fish(0), 'fishKinds'],
        ['fish/greengill', fish(5), 'fishKinds'],
    ])('%s goes by its own bit, and is counted', (row, fill, counter) => {
        const state = withSave(fill);
        expect(ticked(state)).toEqual([row]);
        expect(state.counters?.[counter]).toBe(1);
    });

    it('have a bit of its own for each row, so no two tick together', () => {
        for (const s of collectibles()) {
            const conditions = rowsIn(s, read()).map(e => JSON.stringify(e.collectedBy));
            expect(new Set(conditions).size, s.id).toBe(conditions.length);
        }
    });
});

describe('TP-13: what the page never says', () => {
    it('where a thing is, but in the original game: nobody can tell in a shuffled one', () => {
        const places = ['source', 'locationId', 'locationName', 'pinId', 'mapCell', 'reward'];
        const isOriginalOnly = (when: unknown) => JSON.stringify(when) === JSON.stringify({ variant: 'vanilla' });
        const told = catalogue.collectibles.flatMap(s => s.entries ?? []);
        const rows = [...catalogue.items, ...told.filter(e => !isOriginalOnly(e.when))];
        expect(rows.length).toBeGreaterThan(100);
        for (const r of rows) expect(Object.keys(r).filter(k => places.includes(k)), r.id).toEqual([]);
        expect(catalogue.itemGuide).toBeUndefined();
        /* Missions does: the core holds a walkthrough back in a game declared shuffled, or not known */
        expect(catalogue.variants?.find(v => v.id === 'randomizer')?.shuffled).toBe(true);
    });

    it('the names of what the story gathers, by a title or a gap, before the first is held', () => {
        const gate = (id: string, state: GameState) => {
            const layout = catalogue.inventoryLayouts.find(l => l.id === id);
            if (!layout?.revealWhen) throw new Error(`${id} has no gate`);
            return evaluate(layout.revealWhen, state);
        };
        const first = withSave(v => v.setUint8(SAVE.fusedShadows, 1));
        expect([gate('fused-shadows', read()), gate('fused-shadows', first)]).toEqual(['unmet', 'met']);
        expect([gate('mirror-shards', read()), gate('mirror-shards', first)]).toEqual(['unmet', 'unmet']);
        const layout = catalogue.inventoryLayouts.find(l => l.id === 'fused-shadows');
        const fourth = layout?.kind === 'slotGrid' ? layout.slots[3] : undefined;
        expect(fourth).toEqual({ id: 'fused-shadow-4', when: { has: 'fused-shadow-4' } });
    });
});

describe('the page', () => {
    it('has a slot for everything the decoder can say is held', () => {
        const drawn = catalogue.inventoryLayouts.flatMap(l => (l.kind === 'slotGrid' ? l.slots.flatMap(slotItemIds) : []));
        expect([...drawn].sort()).toEqual([...itemIds].sort());
    });
    it('TP-14: names only pictures the disc’s build makes', () => {
        const built = new Set([...PLAIN_ICONS.keys(), ...Object.keys(BOTTLE_ICONS)]);
        const rows: Array<Pick<CatalogueItem, 'icon'>> = [
            ...catalogue.items,
            ...catalogue.counters,
            ...catalogue.collectibles,
            ...catalogue.collectibles.flatMap(s => s.entries ?? []),
            ...(catalogue.counterRow ?? []).flatMap(c => (c.kind === 'held' ? [c] : [])),
        ];
        const named = new Set(rows.flatMap(r => r.icon ?? []));
        expect([...named].filter(i => !built.has(i))).toEqual([]);
        expect([...built].filter(i => !named.has(i))).toEqual([]);
    });
});
