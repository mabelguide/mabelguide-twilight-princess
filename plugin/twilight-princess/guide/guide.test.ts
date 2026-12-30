import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
    manualProblems,
    manualReachProblems,
    padSets,
    spoilerProblems,
    type GameState,
    type ReferenceEntry,
} from '@mabelguide/sdk';
import { describe, expect, it } from 'vitest';
import { findLocalEnv } from '../../../tools/local-env.mjs';
import { HIDDEN_SKILLS } from '../collection.js';
import { twilightPrincessPack } from '../pack.js';
import { TITLE_SCENE } from '../places.js';
import { afterWrites, played, read } from '../story/played.fixtures.js';
import { MOMENTS } from '../story/play.fixtures.js';
import { CONTROLS } from './controls.js';
import { FOE_EVIDENCE } from './foe-evidence.fixtures.js';
import { BOSS_GUIDE, ENEMY_GUIDE } from './foes.js';
import { ITEM_GUIDE } from './item-guide.js';
import { manual, reference } from './manual.js';
import { askersSaidTooSoon, isMet, itemsSaidTooSoon, linesTold, namesSaidTooSoon, waysSaidTooSoon } from './told.fixtures.js';

const { catalogue } = twilightPrincessPack;
const named = (entries: readonly ReferenceEntry[], state: GameState): string[] =>
    entries.filter(e => !e.revealWhen || isMet(e.revealWhen, state)).map(e => e.title);
const pagesIn = (state: GameState): string[] =>
    manual.sections.filter(s => !s.revealWhen || isMet(s.revealWhen, state)).map(s => s.title);
const upTo = (step: string): GameState => {
    const ids = MOMENTS.map(([id]) => id);
    return played(ids.slice(0, ids.indexOf(step)));
};
const foes = [...ENEMY_GUIDE.entries, ...BOSS_GUIDE.entries];

describe('TP-27: the Manual', () => {
    it('is pages the core can draw, every section on one, each opening with a line', () => {
        expect(manualProblems(catalogue)).toEqual([]);
        expect(manualReachProblems(catalogue)).toEqual([]);
        expect(manual.sections.map(s => s.title)).toEqual(['Controls', 'Items', 'Enemies', 'Bosses', 'How it works']);
        expect(reference.filter(s => !s.intro)).toEqual([]);
        const ids = reference.flatMap(s => s.entries.map(e => e.id));
        expect(new Set(ids).size).toBe(ids.length);
    });

    it.each([
        ['the title screen', read({ ...TITLE_SCENE }), []],
        ['a new game', played([]), ['Wallet']],
    ])('tells of nothing to come on %s', (_, state, held) => {
        expect(pagesIn(state)).toEqual(['Controls', ...(held.length > 0 ? ['Items'] : []), 'How it works']);
        expect(named(foes, state)).toEqual([]);
        expect(named(CONTROLS.entries, state)).not.toContain('The wolf’s moves');
        expect(named(CONTROLS.entries, state)).not.toContain('What the golden wolf taught');
        expect(ITEM_GUIDE.entries.filter(e => isMet(e.when, state)).map(e => e.title)).toEqual(held);
        /* its words too: a tip, a note, a row's detail and what the row needs */
        expect(linesTold(state)).toContain('Into a wall or a pole it knocks things down.');
        expect(itemsSaidTooSoon(state)).toEqual([]);
        expect(namesSaidTooSoon(state)).toEqual([]);
    });

    it('names who asks for things no sooner than Missions does, all through the story', () => {
        const faults = MOMENTS.flatMap(([id]) => askersSaidTooSoon(upTo(id)).map(s => `before ${id}: ${s}`));
        expect(faults).toEqual([]);
    });

    it.each(['enemies', 'bosses', 'item-guide', 'how-it-works'])('names no tool, shape or skill Link has not got, all through the story: %s', page => {
        const faults = [...MOMENTS.map(([id]) => upTo(id)), played(MOMENTS.map(([id]) => id))].flatMap(s => waysSaidTooSoon(page, s));
        expect([...new Set(faults)]).toEqual([]);
    });
});

describe('TP-28: enemies and bosses', () => {
    it('names each boss as it is walked in on, and not before', () => {
        const before = upTo('diababa');
        expect(named(BOSS_GUIDE.entries, before)).toEqual(['Ook', 'Diababa']);
        expect(named(BOSS_GUIDE.entries, upTo('blizzeta'))).not.toContain('Zant');
    });

    it('names Zant nowhere before he is met, but in the names of what is his', () => {
        const allowedNames = ['Poe', 'Chu', 'Rat', 'Keese', 'Freezard', 'Bulblin'];
        const told = spoilerProblems(catalogue, { allowedNames });
        expect(told.map(p => p.split(':')[0])).toEqual(['reference foe-phantom-zant', 'reference foe-zants-hand']);
    });

    it('lists only what is met: no blank card for the rest', () => {
        expect(foes.filter(e => JSON.stringify(e.when) !== JSON.stringify(e.revealWhen)).map(e => e.id)).toEqual([]);
    });

    const roomWrites = [
        ...Array.from({ length: 64 }, (_, table) => Array.from({ length: 64 }, (__, room) => `r${table}.${room}`)).flat(),
        'e0780', 'e1380', 'e0708',
    ];
    const everyRoom = afterWrites(roomWrites);
    const everything: GameState = {
        ...afterWrites([...roomWrites, 'e0501', ...Object.values(HIDDEN_SKILLS).map(no => `e${no.toString(16)}`)]),
        inventory: catalogue.items.map(i => i.id),
    };
    it('names no tool that isn’t held, whatever order the things come in', () => {
        expect(everyRoom.inventory).not.toContain('slingshot');
        expect(['enemies', 'bosses'].flatMap(page => waysSaidTooSoon(page, everyRoom))).toEqual([]);
        /* the first enemies can be met before there is a wolf to speak of */
        const early = afterWrites(['r6.5']);
        expect(named(ENEMY_GUIDE.entries, early)).toEqual(['Bokoblin', 'Keese', 'Deku Baba']);
        expect(waysSaidTooSoon('enemies', early)).toEqual([]);
    });

    it('says what a tool adds once it is held', () => {
        const withTool: GameState = { ...everyRoom, inventory: [...(everyRoom.inventory ?? []), 'gale-boomerang'] };
        const added = linesTold(withTool).filter(line => !linesTold(everyRoom).includes(line));
        expect(added).toContain('Stuns it, and then a cut ends it.');
        const locked = foes.flatMap(e => (e.rows ?? []).filter(r => !isMet(r.revealWhen, everything)).map(r => `${e.id}: ${r.label}`));
        expect(locked).toEqual([]);
        expect(foes.flatMap(e => (e.rows ?? []).filter(r => r.revealWhen === undefined))).toEqual([]);
    });

    it('names every one of them by some room or moment the save tells', () => {
        expect(foes.filter(e => !isMet(e.revealWhen, everyRoom)).map(e => e.title)).toEqual([]);
    });

    it('says how in up to three short sentences, naming no place', () => {
        const PLACE = /\b(Temple|Mines|Grounds|Ruins|Palace|Castle|Faron|Eldin|Lanayru|Kakariko|Hyrule|Snowpeak|Lakebed|Ordon)\b/;
        const faults = foes.filter(({ summary = '' }) =>
            summary.length > 170 || summary.split(/(?<=[.!?])\s+/).length > 3 || !summary.endsWith('.') || PLACE.test(summary));
        expect(faults.map(e => `${e.title}: ${e.summary?.length}`)).toEqual([]);
        expect(PLACE.test('in the Forest Temple')).toBe(true);
    });

    const decomp = findLocalEnv('TP_DECOMP');
    it('has the source’s word for each', () => {
        expect(Object.keys(FOE_EVIDENCE).map(id => `foe-${id}`).sort()).toEqual(foes.map(e => e.id).sort());
    });
    it.runIf(decomp)('finds each fact in the source', () => {
        const missing = Object.entries(FOE_EVIDENCE).flatMap(([id, facts]) =>
            facts.flatMap(([file, says]) => {
                const at = join(decomp ?? '', 'src/d/actor', file.includes('.') ? file : `d_a_${file}.cpp`);
                return existsSync(at) && says.test(readFileSync(at, 'utf8')) ? [] : [`${id}: ${file} ${says}`];
            }),
        );
        expect(missing).toEqual([]);
    });
    it.runIf(decomp)('rests on nothing that most enemies’ files say', () => {
        const dir = join(decomp ?? '', 'src/d/actor');
        const files = readdirSync(dir).filter(f => /^d_a_[be]_/.test(f)).map(f => readFileSync(join(dir, f), 'utf8'));
        const idle = Object.entries(FOE_EVIDENCE).flatMap(([id, facts]) =>
            facts.filter(([, says]) => files.filter(text => says.test(text)).length > files.length / 2).map(([, says]) => `${id}: ${says}`),
        );
        expect(idle).toEqual([]);
    });
});

describe('TP-29: what each thing does', () => {
    const labels = new Map(catalogue.items.map(i => [i.id, i.label]));
    it('has an entry only for what Items lists, by the same name', () => {
        const GROUPS = ['Bottles', 'Bombs'];
        for (const e of ITEM_GUIDE.entries.filter(x => !GROUPS.includes(x.title))) expect(labels.get(e.item ?? ''), e.id).toBe(e.title);
        const asked = JSON.stringify(ITEM_GUIDE.entries.map(e => e.when)).matchAll(/"has":"([^"]+)"/g);
        expect([...asked].map(m => m[1]).filter(id => !labels.has(id ?? ''))).toEqual([]);
    });

    it('tells of a thing once it is held', () => {
        const held = (s: GameState) => ITEM_GUIDE.entries.filter(e => isMet(e.when, s)).map(e => e.title);
        const state = played([]);
        const withBow: GameState = { ...state, inventory: [...(state.inventory ?? []), 'bow'] };
        expect(held(withBow)).toEqual(["Hero's Bow", 'Wallet']);
        expect(pagesIn(withBow)).toContain('Items');
    });

    /* Dusklight's d_save.cpp: getRupeeMax, with its biggerWallets off and on */
    it.each([['Wallet', '300', '500'], ['Big Wallet', '600', '1,000'], ['Giant Wallet', '1,000', '2,000']])(
        'says what a %s holds in the game and with Dusklight’s own setting',
        (title, holds, bigger) => {
            const said = ITEM_GUIDE.entries.find(e => e.title === title)?.summary;
            expect(said).toBe(`Holds ${holds} rupees. Dusklight’s Bigger Wallets setting makes it ${bigger}.`);
        },
    );
});

/** Each move's proof: the game's own function for it. */
const DONE_BY: Readonly<Record<string, readonly [file: string, name: string]>> = {
    Sword: ['d_a_alink.cpp', 'swordSwingTrigger'],
    'What the A sign says': ['d_a_alink.cpp', 'doTrigger'],
    'Lock on': ['d_a_alink.cpp', 'checkAttentionLock'],
    'Push and pull': ['d_a_alink_grab.inc', 'BTN_R'],
    'Call Midna': ['d_a_alink.cpp', 'midnaTalkTrigger'],
    Roll: ['d_a_alink.cpp', 'procFrontRollInit'],
    'Jump attack': ['d_a_alink_cut.inc', 'procCutJumpInit'],
    'Side-hop': ['d_a_alink.cpp', 'procSideStepInit'],
    'Spin attack': ['d_a_alink_cut.inc', 'procCutTurnChargeInit'],
    'Shield Attack': ['d_a_alink.cpp', 'SHIELD_ATTACK'],
    'Mortal Draw': ['d_a_alink_cut.inc', 'checkCutFastReady'],
    'Midna’s field': ['d_a_alink_wolf.inc', 'checkWolfLockAttackChargeState'],
    Senses: ['d_a_alink_wolf.inc', 'wolfSenseTrigger'],
    Howl: ['d_a_alink_wolf.inc', 'startWolfHowlSound'],
    Dig: ['d_a_alink_wolf.inc', 'procWolfDigInit'],
};

describe('TP-30: controls', () => {
    it('are the GameCube’s buttons, a set for each thing Link may be doing', () => {
        expect(padSets(CONTROLS).map(s => [s.pad, s.id])).toEqual(
            ['buttons', 'moves', 'skills', 'horse', 'wolf', 'screens'].map(id => ['gamecube', `how-${id}`]),
        );
        const rows = CONTROLS.entries.flatMap(e => e.rows ?? []);
        expect(Object.keys(DONE_BY).filter(label => !rows.some(r => r.label === label))).toEqual([]);
    });

    it('teaches a hidden skill once it is learned', () => {
        const state = afterWrites(['e2904']);
        const rows = CONTROLS.entries.find(e => e.id === 'how-skills')?.rows ?? [];
        expect(rows.filter(r => isMet(r.revealWhen, state)).map(r => r.label)).toEqual(['Ending Blow']);
    });

    const decomp = findLocalEnv('TP_DECOMP');
    it.runIf(decomp)('names functions the game has', () => {
        const missing = Object.entries(DONE_BY).filter(
            ([, [file, name]]) => !readFileSync(join(decomp ?? '', 'src/d/actor', file), 'utf8').includes(name),
        );
        expect(missing).toEqual([]);
    });
});
