import { evaluate, getCollectibleStatus, type CollectibleEntry, type Condition, type GameState } from '@mabelguide/sdk';
import { describe, expect, it } from 'vitest';
import { FakeDusklight, LINUX_204, PLAYING, type FakeState } from '../dusklight/fake-game.fixtures.js';
import { dusklightSource } from '../dusklight/source.js';
import { twilightPrincessPack } from '../pack.js';
import { pinRules } from '../pin-categories.js';
import { PLACES, TITLE_SCENE } from '../places.js';
import { SAVE, STAGE_BITS, STAGE_BITS_BYTES } from '../save-block.js';
import { goalCategory } from '../tools/goal-pins.js';
import { sidePins } from '../tools/side-pins.js';
import { played } from '../story/played.fixtures.js';
import { STORY } from '../story/walkthrough.js';
import { BUG_SPOTS } from './bugs.js';
import { HEARTS } from './hearts.js';
import { POES } from './poes.js';
import { WOLVES } from './wolves.js';

/* What Items and Side Quests say of the things a player loses track of, through the made-up game. */

const { catalogue } = twilightPrincessPack;
type Fill = (v: DataView) => void;
const read = (fillSave: Fill = () => undefined, change: Partial<FakeState> = {}): GameState => {
    const game = new FakeDusklight(LINUX_204, { ...PLAYING, fillSave, ...change });
    const state = dusklightSource.createSession(game.memory)?.poll();
    if (!state) throw new Error('the made-up game was not read');
    return state;
};
const all = (...fills: Fill[]): Fill => v => fills.forEach(f => f(v));
const event = (no: number): Fill => v => v.setUint8(SAVE.events + (no >> 8), v.getUint8(SAVE.events + (no >> 8)) | (no & 0xff));
/* bit n of the four big-endian words a place keeps its switches in */
const flick = (from: number, no: number): Fill => v => {
    const at = from + STAGE_BITS.switches + (no >> 5) * 4;
    v.setUint32(at, (v.getUint32(at) | (1 << (no & 31))) >>> 0);
};
const switchIn = (table: number, no: number): Fill => flick(SAVE.stageBits + table * STAGE_BITS_BYTES, no);

const setOf = (id: string): CollectibleEntry[] => {
    const set = catalogue.collectibles.find(s => s.id === id);
    if (!set?.entries) throw new Error(`no list ${id}`);
    return set.entries;
};
const listed = (id: string, state: GameState): CollectibleEntry[] =>
    setOf(id).filter(e => !e.when || evaluate(e.when, state) === 'met');
const ticked = (id: string, state: GameState): string[] =>
    listed(id, state).filter(e => getCollectibleStatus(e, state) === 'collected').map(e => e.id);
const side = (state: GameState) =>
    catalogue.missions.filter(m => m.group === 'side' && (!m.when || evaluate(m.when, state) === 'met'));
const LISTS: ReadonlyArray<readonly [id: string, rows: number]> = [
    ['pieces-of-heart', 45],
    ['poe-souls', 60],
    ['golden-bugs', 24],
    ['hidden-skills', 7],
];
const OTHER_GAMES = ['randomizer', 'a mode nobody knows'];

describe('TP-20: the four lists', () => {
    it.each(LISTS)('%s: %i rows, none ticked in a new game, each with its place and where to look', (id, rows) => {
        const state = read();
        expect(listed(id, state)).toHaveLength(rows);
        expect(ticked(id, state)).toEqual([]);
        for (const e of listed(id, state)) expect(e.where?.length ?? 0, e.id).toBeGreaterThan(20);
        if (id !== 'hidden-skills') for (const e of listed(id, state)) expect(e.locationId, e.id).toBeTruthy();
    });

    it('a piece goes by its own bit, by hand from the fortune teller’s six bytes, and is counted', () => {
        const state = read(all(event(0xf001), event(0xec08), event(0xeb10)));
        expect(ticked('pieces-of-heart', state)).toHaveLength(3);
        expect(ticked('pieces-of-heart', state)).toEqual(expect.arrayContaining(['charlo', 'goats', 'cliff-chest']));
        expect(state.counters?.heartPiecesFound).toBe(3);
    });

    it('the cats wait for Ilia’s memory, not for the book that can be had without it', () => {
        const isTold = (state: GameState) => {
            const row = listed('pieces-of-heart', state).find(e => e.id === 'twenty-cats');
            expect(row?.revealWhen).toBeDefined();
            return row?.revealWhen !== undefined && evaluate(row.revealWhen, state) === 'met';
        };
        expect(isTold(played(['save-impaz', 'sky-book']))).toBe(false);
        expect(isTold(played(['save-impaz', 'ilia-remembers']))).toBe(true);
    });

    it('a Poe goes by its switch, in the save and in the place Link is in; the count is the save’s own', () => {
        const souls: Fill = v => v.setUint8(SAVE.poeSouls, 2);
        expect(ticked('poe-souls', read(all(switchIn(9, 0x1f), switchIn(4, 0x4d), souls)))).toEqual(['poe_9_31', 'poe_4_77']);
        const here = read(souls, { saveTable: 4, fillStage: flick(0, 0x46) });
        expect(ticked('poe-souls', here)).toEqual(['poe_4_70']);
        expect(here.counters?.poeSouls).toBe(2);
        /* the save's older copy of the place Link is in is not what counts */
        expect(ticked('poe-souls', read(switchIn(4, 0x46), { saveTable: 4 }))).toEqual([]);
    });

    it('a thing in a hole with no name is under the place above it; the rest are pinned', () => {
        const rows = LISTS.flatMap(([id]) => (id === 'hidden-skills' ? [] : listed(id, read())));
        const unpinned = rows.filter(e => !e.pinId);
        expect(unpinned.map(e => e.locationName).sort()).toEqual(['Gerudo Desert', 'Gerudo Desert', 'Hyrule Field', 'Hyrule Field', 'Hyrule Field', 'Lost Woods']);
        expect(rows.filter(e => /^Grotto/.test(e.locationName ?? ''))).toEqual([]);
    });

    it('no two rows go by one bit, and no two share a pin', () => {
        for (const [id] of LISTS) {
            const rows = listed(id, read());
            expect(new Set(rows.map(e => JSON.stringify(e.collectedBy))).size, id).toBe(rows.length);
            const pins = rows.flatMap(e => e.pinId ?? []);
            expect(new Set(pins).size, id).toBe(pins.length);
        }
    });
});

/** What a row's words ask for, and the item its needs must list. */
const ASKS_FOR: ReadonlyArray<readonly [RegExp, string]> = [
    [/iron boots|\bboots\b/i, 'iron-boots'],
    [/boomerang/i, 'gale-boomerang'],
    [/\bbomb arrows?\b|\barrows?\b/i, 'bow'],
    [/dark cave|light (both|the|all) /i, 'lantern'],
    [/\bhook\b|clawshot/i, 'clawshot'],
    [/\brail\b|spinner/i, 'spinner'],
    [/Ball and Chain|break the ice|sheet of ice/i, 'ball-and-chain'],
    [/statue (stands|behind|on)|small statue|dominion rod/i, 'dominion-rod'],
    [/as a wolf|turn wolf|Midna carry/i, 'shadow-crystal'],
];
/** Rows whose words name a thing they don't ask for, each with why. */
const ASKED_ELSEWHERE: Readonly<Record<string, string>> = {
    'fishing-rock: clawshot': 'one of three ways; the rod is in its needs',
    'fishing-rock: gale-boomerang': 'one of three ways; the rod is in its needs',
    'Thirty-third floor: bow': 'a help, not a must',
};

describe('TP-21: what a thing takes', () => {
    const rows = [...HEARTS.map(h => ({ ...h, needs: h.needs ?? [] })), ...POES.map(p => ({ id: p.name, ...p, needs: ['shadow-crystal', ...(p.needs ?? [])] }))];
    const missing = () =>
        rows.flatMap(r => {
            const held = new Set([...r.needs, ...(r.needs.includes('double-clawshots') ? ['clawshot'] : [])]);
            const asked = ASKS_FOR.filter(([w, id]) => w.test(r.where) && !held.has(id) && !(r.also ?? []).join().match(w));
            return asked.map(([, id]) => `${r.id}: ${id}`);
        });
    it('its words ask for nothing its needs leave out', () => {
        expect(missing().filter(m => !(m in ASKED_ELSEWHERE))).toEqual([]);
        expect(Object.keys(ASKED_ELSEWHERE).filter(k => !missing().includes(k))).toEqual([]);
    });
    it('names items the pack has', () => {
        const items = new Set(catalogue.items.map(i => i.id));
        const named = [...HEARTS, ...POES, ...Object.values(BUG_SPOTS)].flatMap(r => r.needs ?? []);
        expect(named.filter(n => !items.has(n))).toEqual([]);
    });
});

describe('TP-21: the way down to a Poe', () => {
    const takes = (name: string) => {
        const row = POES.find(p => p.name === name);
        if (!row) throw new Error(`no Poe ${name}`);
        return [...(row.needs ?? []), ...(row.also ?? [])];
    };
    /* each tenth floor of the Cave of Ordeals is closed by what one more item opens */
    it.each([
        ['Seventeenth floor', ['spinner']],
        ['Thirty-third floor', ['spinner', 'ball-and-chain', 'dominion-rod', 'The Dominion Rod’s power back']],
        ['Forty-fourth floor', ['spinner', 'ball-and-chain', 'dominion-rod', 'double-clawshots', 'The Dominion Rod’s power back']],
    ])('%s takes what opens the floors above it', (name, needs) => {
        expect(takes(name)).toEqual(needs);
    });
    it('the rod works in the old temple before its power is back elsewhere', () => {
        expect(takes('In the wall of the old hall')).toEqual(['dominion-rod']);
        expect(HEARTS.find(h => h.id === 'old-temple-statue')?.also).toBeUndefined();
    });
    it('the one in Faron’s fog is out at any hour', () => {
        expect(takes('In the fog')).toEqual([]);
    });
});

describe('TP-22: Side Quests', () => {
    it('has what is left, and what is done after it with what it gave', () => {
        expect(side(read())).toHaveLength(15);
        expect(side(read()).every(m => m.reward === undefined && m.section !== 'Done')).toBe(true);
        const state = read(all(event(0x3a80), event(0x3c08), event(0xec08)));
        const ids = side(state).map(m => m.id);
        expect(ids).toHaveLength(15);
        expect(ids.slice(-2)).toEqual(['wolf-trail-done', 'heart-goats-done']);
        expect(side(state).slice(-2).map(m => m.reward)).toEqual(['The next Hidden Skill', 'A Piece of Heart']);
    });
    it.each(WOLVES.map(w => [w.id, w] as const))('the %s wolf: its stone first, then the wolf', (_, w) => {
        const quest = catalogue.missions.find(m => m.id === `wolf-${w.id}`);
        const steps = (s: GameState) => quest?.steps?.map(x => x.done && evaluate(x.done, s));
        const howl: Record<string, number> = { trail: 0x3a80, river: 0x3a40, woods: 0x3a20, lake: 0x3a10, snow: 0x3a08, village: 0x3a04 };
        expect(steps(read())).toEqual(['unmet', 'unmet']);
        expect(steps(read(event(howl[w.id] ?? 0)))).toEqual(['met', 'unmet']);
    });
    it('Jovani’s curse is told once Jovani is met, and counts the souls', () => {
        const jovani = catalogue.missions.find(m => m.id === 'jovani');
        const told = (s: GameState) => evaluate(jovani?.revealWhen as Condition, s);
        expect([told(read()), told(read(event(0x3880)))]).toEqual(['unmet', 'met']);
        expect(jovani?.progress).toEqual({ counter: 'poeSouls', target: 60 });
    });
});

describe('TP-23: what is held back', () => {
    const isTold = (c: { revealWhen?: Condition | undefined }, s: GameState) => !c.revealWhen || evaluate(c.revealWhen, s) === 'met';
    const FIRST_PLACES = ['Ordon Village', 'Ordon Ranch', 'Ordon Spring', 'Faron Woods'];
    it('a new game, the title and a load name only the places the game starts in', () => {
        const states = [
            read(),
            read(undefined, { stage: TITLE_SCENE.stage, layer: TITLE_SCENE.layer }),
            read(undefined, { link: null }),
        ];
        for (const state of states) {
            const rows = LISTS.flatMap(([id]) => setOf(id)).filter(e => e.locationId && isTold(e, state));
            expect(rows.length).toBeGreaterThan(0);
            expect([...new Set(rows.map(e => e.locationName))].filter(n => !FIRST_PLACES.includes(n ?? ''))).toEqual([]);
            const quests = catalogue.missions.filter(m => m.group === 'side' && isTold(m, state));
            expect(quests.map(m => m.id)).toEqual([]);
            const sections = (catalogue.missionSections ?? []).filter(s => isTold(s, state));
            expect(sections.map(s => s.section)).toEqual([]);
        }
    });
    it('no quest is told before its section is', () => {
        const gate = new Map((catalogue.missionSections ?? []).map(s => [s.section, s.revealWhen]));
        const flags = [0x3a80, 0x3880, 0x0601, 0x4240];
        for (const f of flags) {
            const state = read(event(f));
            for (const m of catalogue.missions.filter(q => q.group === 'side' && gate.has(q.section ?? '')))
                if (isTold(m, state)) expect(isTold({ revealWhen: gate.get(m.section ?? '') }, state), `${m.id} at ${f}`).toBe(true);
        }
    });
    it.each(OTHER_GAMES)('in %s nothing says where a thing is, and what is found is still ticked', mode => {
        const state = read(all(v => v.setUint32(SAVE.gotItems + 6 * 4, 1 << (0xd4 & 31)), event(0x2904)), { mode });
        expect(state.variant).not.toBe('vanilla');
        for (const [id] of LISTS)
            for (const e of listed(id, state)) expect([e.pinId, e.locationId, e.needItems, e.needs], e.id).toEqual([undefined, undefined, undefined, undefined]);
        expect(LISTS.map(([id]) => listed(id, state).length)).toEqual([1, 1, 24, 7]);
        expect(ticked('golden-bugs', state)).toEqual(['ant-male-anywhere']);
        expect(ticked('hidden-skills', state)).toEqual(['ending-blow-anywhere']);
        expect(side(state)).toEqual([]);
    });
});

describe('TP-24: the pins', () => {
    const place = (name: string) => {
        const found = PLACES.find(p => p.name === name);
        if (!found) throw new Error(`no place ${name}`);
        return found;
    };
    const actor = (name: string, params: number) => ({ name, list: 'ACTR', layer: undefined, params, x: 1, y: 2, z: 3 }) as unknown as Parameters<typeof sidePins>[0][number];
    const ids = (name: string, saveTable: number, ...actors: ReturnType<typeof actor>[]) =>
        sidePins(actors, { place: place(name), room: 0, saveTable }).map(p => p.id);

    it('a Poe by its place and switch, and one that is only in a scene not at all', () => {
        expect(ids('Lake Hylia', 4, actor('E_hp', 0x4600), actor('E_hp', 0x0100), actor('E_ba', 0x4600))).toEqual(['poe_4_70']);
    });
    it('a loose piece by its number, and a small key’s kind of number not at all', () => {
        expect(ids('Hyrule Field', 6, actor('htPiece', 0x8100), actor('htPiece', 0x0100))).toEqual(['heart_field-tree']);
    });
    it('a bug by its sex, only in its own place', () => {
        expect(ids('Kakariko Graveyard', 3, actor('I_Ari', 0), actor('I_Ari', 0x10))).toEqual(['bug_ant-male']);
        expect(ids('Abandoned House', 3, actor('I_Ari', 0x10))).toEqual(['bug_ant-female']);
    });
    it('a stone and its wolf by their numbers', () => {
        expect(ids('Lake Hylia', 4, actor('WdStone', 0xdb_0000))).toEqual(['stone_lake']);
        expect(ids('Ordon Spring', 0, actor('GWolf', 0x0000_0200), actor('GWolf', 0x0000_0100))).toEqual(['wolf_trail']);
    });
    it('drawn in the original game alone, a wolf only once its stone is howled at', () => {
        const [pin] = sidePins([actor('GWolf', 0x0200)], { place: place('Ordon Spring'), room: 0, saveTable: 0 });
        const hidden = (s: GameState) => evaluate(pin?.hiddenWhen as Condition, s);
        const howled = event(0x3a80);
        expect([hidden(read()), hidden(read(howled)), hidden(read(howled, { mode: 'randomizer' }))]).toEqual(['met', 'unmet', 'met']);
    });
    it('TP-25: Next’s mark fits what stands there: a fight, a thing or a person', () => {
        expect(['E_rd', 'B_ob', 'zanB'].map(t => goalCategory(t).category)).toEqual(Array(3).fill('story-fights'));
        expect(['Obj_key', 'mstrsrd', 'WarpBrg'].map(t => goalCategory(t).category)).toEqual(Array(3).fill('story-things'));
        expect(goalCategory('Aru').category).toBe('story');
    });
    it('TP-25: a picture is for a step the story has', () => {
        const goals = pinRules().flatMap(r => r.match.ids ?? []).filter(id => id.startsWith('goal_'));
        const steps = new Set(STORY.flatMap(c => c.steps).map(s => `goal_${s.id}`));
        expect(goals).toHaveLength(4);
        expect(goals.filter(g => !steps.has(g))).toEqual([]);
    });
});
