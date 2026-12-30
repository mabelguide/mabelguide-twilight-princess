import {
    createEvaluationContext,
    evaluate,
    findNextStep,
    guardNotNull,
    knownGoalPins,
    namesMatcher,
    unseenNames,
    type Condition,
    type GameState,
} from '@mabelguide/sdk';
import { describe, expect, it } from 'vitest';
import { twilightPrincessPack } from '../pack.js';
import { TITLE_SCENE } from '../places.js';
import { STAGE_BITS } from '../save-block.js';
import { MOMENTS } from './play.fixtures.js';
import { afterWrites, played, read, write, writesOf } from './played.fixtures.js';
import { goalPinId, isNext, STORY, walkthrough } from './walkthrough.js';

const { catalogue } = twilightPrincessPack;
/* a context keeps what it worked out, so each state has its own */
const contexts = new WeakMap<GameState, ReturnType<typeof createEvaluationContext>>();
const contextOf = (state: GameState) => {
    const ctx = contexts.get(state) ?? createEvaluationContext(catalogue, state);
    contexts.set(state, ctx);
    return ctx;
};
const written = STORY.flatMap(c => c.steps);
const steps = walkthrough.chapters.flatMap(c => c.steps);
const LAST = 'last-fights';
const tracked = MOMENTS.map(([id]) => id);

const nextOf = (state: GameState): string | undefined => findNextStep(walkthrough, state, contextOf(state))?.step.id;
const isMet = (when: Condition | undefined, state: GameState): boolean =>
    when !== undefined && evaluate(when, state, contextOf(state)) === 'met';
const doneIn = (state: GameState): string[] => steps.filter(s => isMet(s.done, state)).map(s => s.id);
const chapterOf = (id: string) => guardedFind(STORY, c => c.steps.some(s => s.id === id), id);
function guardedFind<T>(list: readonly T[], is: (t: T) => boolean, what: string): T {
    const found = list.find(is);
    guardNotNull(found, `nothing is ${what}`);
    return found;
}

describe('TP-15: the main story, played by what the game writes', () => {
    it('has a moment for every step but the last fights, which the game never saves', () => {
        expect(written.filter(s => !s.done).map(s => s.id)).toEqual([LAST]);
        expect(tracked).toEqual(written.filter(s => s.done).map(s => s.id));
        expect(new Set(steps.map(s => s.id)).size).toBe(steps.length);
    });

    it('names each step as Next in turn, from a new game to the last fights', () => {
        tracked.forEach((id, i) => {
            const state = played(tracked.slice(0, i));
            expect(nextOf(state)).toBe(id);
            expect(doneIn(state), `before ${id}`).toEqual(tracked.slice(0, i));
        });
        expect(nextOf(played(tracked))).toBe(LAST);
    });

    it('ticks a step by any one of what it rests on, and rests on nothing the game does not write there', () => {
        const onLater: Record<string, number> = {};
        for (const step of written.filter(s => s.done)) {
            const proofs = writesOf(step.id).filter(w => !w.startsWith('-'));
            const ofIt = (c: Condition) => proofs.some(w => isMet(c, afterWrites([w])));
            const others = (step.done ?? []).filter(c => !ofIt(c));
            expect(others.length, step.id).toBeLessThan(step.done?.length ?? 0);
            if (others.length > 0) onLater[step.id] = others.length;
            /* a later moment is one the list has, further on */
            for (const c of others) {
                const at = tracked.findIndex(id => writesOf(id).some(w => isMet(c, afterWrites([w]))));
                expect(at > tracked.indexOf(step.id) || step.id in NEVER_WRITTEN, step.id).toBe(true);
            }
        }
        expect(onLater).toEqual(RESTS_ON_LATER);
    });

    it.each(['first-orb', 'second-orb'])('%s: in the phantom’s room and not yet won, it is still Next', id => {
        const before = tracked.slice(0, tracked.indexOf(id)).flatMap(writesOf);
        const walkedIn = [...before, ...writesOf(id).filter(w => w.startsWith('r'))];
        expect(nextOf(afterWrites(walkedIn))).toBe(id);
        expect(nextOf(afterWrites([...walkedIn, ...writesOf(id)]))).not.toBe(id);
    });

    it('ends each chapter on a step the story needs, and goes on with every other one walked past', () => {
        const optional = written.filter(s => s.isOptional).map(s => s.id);
        expect(optional).toEqual(['ilia-remembers']);
        for (const id of optional) expect(CHAPTER_ENDS).not.toContain(id);
        const needed = tracked.filter(id => !optional.includes(id));
        needed.forEach((id, i) => {
            const state = played(needed.slice(0, i + 1));
            const next = nextOf(state);
            const after = needed[i + 1] ?? LAST;
            /* one that can be walked past is still offered while its chapter runs */
            const offered = tracked[tracked.indexOf(id) + 1] ?? LAST;
            expect([after, offered], `after ${id}`).toContain(next);
            for (const past of optional) expect(doneIn(state)).not.toContain(past);
        });
        expect(nextOf(played(needed))).toBe(LAST);
        expect(nextOf(played(needed.slice(0, needed.indexOf('sky-book') + 1)))).toBe('book-to-shad');
    });

    it.each(tracked)('goes on when %s left no mark', id => {
        const at = tracked.indexOf(id);
        const chapter = chapterOf(id);
        /* what comes after it and can't be done before it: a later step of the chapter, or the next chapter's end */
        const later = chapter.steps.slice(chapter.steps.findIndex(s => s.id === id) + 1).find(s => s.done && !s.isLoose);
        if (!later) return expect(CHAPTER_ENDS).toContain(id);
        const upTo = tracked.slice(0, tracked.indexOf(later.id) + 1).filter(t => t !== id);
        if (written.find(s => s.id === id)?.isOptional) expect(doneIn(played(upTo))).not.toContain(id);
        else expect(doneIn(played(upTo))).toContain(id);
        const next = nextOf(played(upTo));
        expect(tracked.indexOf(next ?? '') > at || next === LAST, `${id} missed: Next is ${next}`).toBe(true);
    });

    it('never names a done step, played backwards or with every other step missed', () => {
        const backwards = tracked.map((_, i) => tracked.slice(i));
        const odd = tracked.map((_, i) => tracked.slice(0, i).filter((__, k) => k % 2 === 1));
        for (const ids of [...backwards, ...odd]) {
            const state = played(ids);
            expect(doneIn(state)).not.toContain(nextOf(state));
        }
    });

    it('lets the steps that go in any order be done first, and leaves the ones over them open', () => {
        const loose = written.filter(s => s.isLoose).map(s => s.id);
        expect(loose).toHaveLength(8);
        for (const id of loose) {
            const first = chapterOf(id).steps[0]?.id ?? '';
            const before = [...tracked.slice(0, tracked.indexOf(first)), id];
            expect(nextOf(played(before)), id).toBe(first === id ? tracked[tracked.indexOf(id) + 1] : first);
        }
    });
});

/** Steps whose chapter ends with them: their mark is two or more bits, or nothing else shows it. */
const CHAPTER_ENDS = STORY.map(c => c.steps.filter(s => s.done).at(-1)?.id);

/** How many of what a step rests on a later moment writes, not its own. */
const RESTS_ON_LATER: Readonly<Record<string, number>> = {
    'wooden-sword': 1,
    'turned-back': 2,
    'buy-bombs': 2,
    'camp-key': 1,
    'reekfish': 1,
    'sky-letter-faron': 1,
    'sky-letter-gorge': 1,
    'sky-letter-eldin': 1,
    'sky-letter-theatre': 1,
    'sky-letter-lake': 1,
    'castle-door': 1,
};
/** Steps resting on something this play never meets, each with what. */
const NEVER_WRITTEN: Readonly<Record<string, string>> = {
    'buy-bombs': 'a bomb bag in the second or the third slot, for whoever has the first one full',
    'castle-door': 'the boss’s room, on its other layer',
};

describe('TP-16: a boss and what it leaves', () => {
    const falls: ReadonlyArray<readonly [string, string]> = [
        ['diababa', 'forest-prize'],
        ['fyrus', 'mines-prize'],
        ['morpheel', 'lakebed-prize'],
        ['stallord', 'mirror-chamber'],
        ['blizzeta', 'ruins-prize'],
        ['armogohma', 'time-prize'],
        ['argorok', 'city-prize'],
    ];
    it.each(falls)('%s down, and %s still to do', (boss, prize) => {
        const state = played(tracked.slice(0, tracked.indexOf(boss) + 1));
        expect(nextOf(state)).toBe(prize);
        expect(doneIn(state)).not.toContain(prize);
    });

    it('the food stays found once the soup has it', () => {
        for (const id of ['pumpkin', 'cheese']) {
            const writes = writesOf(id);
            expect(writes.some(w => w.startsWith('-')), id).toBe(true);
            expect(doneIn(played(tracked.slice(0, tracked.indexOf(id) + 1)))).toContain(id);
        }
    });

    it("the dungeon Link is in is read from the stage's own copy", () => {
        const fell = (v: DataView): void => v.setUint8(STAGE_BITS.dungeonItems, 1 << 3);
        const upTo = tracked.slice(0, tracked.indexOf('diababa')).flatMap(writesOf);
        const state = read({ saveTable: 16, fillStage: fell, fillSave: v => upTo.forEach(w => write(v, w)) });
        expect(nextOf(state)).toBe('forest-prize');
    });
});

describe('TP-17: what is held back', () => {
    const shown = (state: GameState) => {
        const chapters = walkthrough.chapters.filter(c => !c.revealWhen || isMet(c.revealWhen, state));
        const named = chapters.flatMap(c => c.steps).filter(s => !s.revealWhen || isMet(s.revealWhen, state));
        return { chapters: chapters.map(c => c.id), steps: named.map(s => s.id) };
    };
    it('a chapter, until the one before is over', () => {
        STORY.forEach((chapter, i) => {
            const before = tracked.slice(0, tracked.indexOf(chapter.steps[0]?.id ?? ''));
            expect(shown(played(before)).chapters, chapter.id).toEqual(STORY.slice(0, i + 1).map(c => c.id));
        });
    });

    it('a chapter with a step done early, still until the one before is over: no tick, for the app names a chapter by one', () => {
        for (const [i, chapter] of STORY.entries()) {
            const [first] = chapter.steps;
            if (i === 0 || !first) continue;
            const before = tracked.slice(0, tracked.indexOf(first.id) - 1);
            for (const early of chapter.steps.filter(s => s.done)) {
                const state = afterWrites([...before, early.id].flatMap(writesOf));
                if (isMet(walkthrough.chapters[i - 1]?.steps.at(-1)?.done, state)) continue;
                expect(shown(state).chapters, early.id).not.toContain(chapter.id);
                const ids = chapter.steps.map(s => s.id);
                expect(doneIn(state).filter(id => ids.includes(id)), early.id).toEqual([]);
            }
        }
    });

    it("a boss's name, until Link is in its room", () => {
        const names: Readonly<Record<string, string>> = {
            diababa: 'Diababa', fyrus: 'Fyrus', morpheel: 'Morpheel', stallord: 'Stallord', blizzeta: 'Blizzeta',
            armogohma: 'Armogohma', argorok: 'Argorok', zant: 'Zant',
        };
        for (const [id, name] of Object.entries(names)) {
            const door = tracked.slice(0, tracked.indexOf(id));
            const [ahead, inside] = [door.slice(0, -1), door].map(ids => shown(played(ids)).steps);
            expect(ahead, id).not.toContain(id);
            expect(inside, id).toContain(id);
            const says = namesMatcher([name]);
            const others = written.filter(s => s.id !== id && says(`${s.title} ${s.text}`)).map(s => s.id);
            expect(others, name).toEqual([]);
        }
    });

    it('everything a new game holds back, on the title, while a stage loads and in a new game', () => {
        const title = read({ stage: TITLE_SCENE.stage, layer: TITLE_SCENE.layer });
        const loading = read({ link: null });
        expect([title.phase, loading.phase]).toEqual(['title', 'loading']);
        const fresh = shown(read({}));
        expect(fresh.chapters).toEqual(['ordon']);
        for (const state of [title, loading]) expect(shown(state)).toEqual(fresh);
    });
});

/** What a step's words ask for by name, and the item its needs must list. */
const ASKS_FOR: ReadonlyArray<readonly [RegExp, string]> = [
    [/Iron Boots|\bboots\b/, 'iron-boots'],
    [/boomerang/i, 'gale-boomerang'],
    [/\barrows?\b|\bshoot\b/i, 'bow'],
    [/Lantern/, 'lantern'],
    [/slingshot/, 'slingshot'],
    [/Two Clawshots|Double Clawshots/i, 'double-clawshots'],
    [/Clawshot(?!s)/, 'clawshot'],
    [/Spinner|\bspin in\b/i, 'spinner'],
    [/Ball and Chain/, 'ball-and-chain'],
    [/Dominion Rod|\bthe rod\b/, 'dominion-rod'],
    [/Zora Armor/, 'zora-armor'],
    [/\bcast\b/, 'fishing-rod'],
];
/** Words that name a thing without asking for it, each with why. */
const ASKED_ELSEWHERE: Readonly<Record<string, string>> = {
    'slingshot': 'buys it',
    'zora-armor': 'wins it',
    'wooden-sword': 'the slingshot is in its needs; the spider can be shot with nothing else',
    'lantern': 'gives it',
    'gale-boomerang': 'wins it',
    'iron-boots': 'wins them',
    'clawshot': 'wins it; the bow opens the way',
    'camp-key': 'shoots with the bow, which any later chapter has; a sword does as well',
    'ball-and-chain': 'wins it',
    'old-temple': 'arrows are one way of two',
    'dominion-rod': 'wins it',
    'launch': 'a packing list for the city; what the launch itself takes is in its needs',
    'enter-village': 'a packing list for the village',
    'double-clawshots': 'wins it, and has the one the last chapter used',
    'second-orb': 'a Clawshot is one of the two in its needs',
    'zant': 'a Clawshot is one of the two in its needs',
};
/** Steps with no one spot to mark, each with why. */
const NO_PIN: Readonly<Record<string, string>> = {
    'faron-tears-all': 'many insects over the whole wood; the game marks each on its own map',
    'four-monkeys': 'four cages in four rooms',
    'forest-prize': 'where the boss fell, in the one room',
    'eldin-tears-all': 'many insects over the village and the trail',
    'save-colin': 'a chase over the field',
    'mines-prize': 'where the boss fell, in the one room',
    'lanayru-tears-all': 'many insects from the lake to the river’s head',
    'guard-wagon': 'a ride across the field',
    'lakebed-prize': 'where the boss fell, in the one room',
    'camp-chief': 'the disc places the chief for a film, not where the fight is',
    'four-poes': 'four ghosts in four rooms, each on its own trail',
    'reekfish': 'the disc places the pool’s fish, not the two rocks',
    'blizzeta': 'the ground of the arena is a thing of its own, so the map draws only the doorway',
    'ruins-prize': 'where the boss fell, in the one room',
    'bring-statue': 'a walk from the top of the temple to its first hall',
    'time-prize': 'where the boss fell, in the one room',
    'wooden-statue': 'the bone dogs come up round Link wherever the road is dark',
    'city-prize': 'where the boss fell, in the one room',
    'enter-palace': 'the mirror stands past the ground the map draws',
    'light-sword': 'the court is where Link comes out with the orb',
    'castle-barrier': 'the gate stands past the ground the map draws',
    'castle-hall': 'two keys, in two courts',
    'last-fights': 'four fights in three places',
};

describe('TP-18: the words of a step', () => {
    const text = (s: { title: string; text: string }) => `${s.title}. ${s.text}`;
    it('ask for nothing its needs leave out', () => {
        const missing = written.flatMap(s => {
            const asked = ASKS_FOR.filter(([words, id]) => words.test(text(s)) && !(s.needs ?? []).includes(id));
            return asked.length > 0 && !(s.id in ASKED_ELSEWHERE) ? [`${s.id}: ${asked.map(([, id]) => id).join(', ')}`] : [];
        });
        expect(missing).toEqual([]);
        const items = new Set(catalogue.items.map(i => i.id));
        expect(written.flatMap(s => s.needs ?? []).filter(id => !items.has(id))).toEqual([]);
    });

    it('have an excuse only where one is needed', () => {
        const asking = written.filter(s => ASKS_FOR.some(([words, id]) => words.test(text(s)) && !(s.needs ?? []).includes(id)));
        expect(Object.keys(ASKED_ELSEWHERE).filter(id => !asking.some(s => s.id === id))).toEqual([]);
    });

    it('tell no side, which the Wii game and a mirrored one swap', () => {
        const SIDES = /\b(east|west|eastern|western|clockwise|counter-?clockwise)\b|\b(to|on|at) (the|your|its) (left|right)\b|\b(left|right)(-hand| side| wing| door| path)\b/i;
        expect(written.filter(s => SIDES.test(text(s))).map(s => s.id)).toEqual([]);
        expect(SIDES.test('take the left path')).toBe(true);
    });
});

describe('TP-19: where a step ends', () => {
    it('is a spot on the Map, or has a reason not to be', () => {
        expect(written.filter(s => !s.goal).map(s => s.id).sort()).toEqual(Object.keys(NO_PIN).sort());
        for (const s of steps) expect(s.locationId, s.id).toBeDefined();
        const ids = written.flatMap(s => goalPinId(s) ?? []);
        expect(new Set(ids).size).toBe(ids.length);
        expect(knownGoalPins(walkthrough).flatMap(k => k.pinIds)).toHaveLength(ids.length);
    });

    it('is known to be Next just when the app says so, so a plain chest makes way for its mark and no other time', () => {
        const pinned = written.filter(s => s.goal && ('chest' in s.goal.at || 'bossDoor' in s.goal.at));
        expect(pinned.length).toBeGreaterThan(20);
        const states = [
            ...tracked.map((_, i) => played(tracked.slice(0, i))),
            played(tracked),
            ...tracked.map(id => played(tracked.filter(t => t !== id))),
            ...tracked.map(id => afterWrites(writesOf(id))),
        ];
        for (const state of states) {
            const next = nextOf(state);
            expect(pinned.filter(s => isMet(isNext(s.id), state)).map(s => s.id)).toEqual(
                pinned.filter(s => s.id === next).map(s => s.id),
            );
        }
        /* nothing keeps such a step back once it is Next, or neither mark would be drawn */
        expect(pinned.filter(s => s.revealWhen)).toEqual([]);
    });

    it('at a chest or a boss’s door names nothing the page holds back by then, so the mark has its name and its card says how', () => {
        const pinned = written.filter(s => s.goal && ('chest' in s.goal.at || 'bossDoor' in s.goal.at));
        const held = pinned.flatMap(s => {
            const state = played(tracked.slice(0, tracked.indexOf(s.id)));
            const says = namesMatcher(unseenNames({
                catalogue, state, ctx: contextOf(state), level: 'left', isRevealed: () => false, unvisitedAreas: [],
            }));
            return [says(s.goal?.label ?? '') ? `${s.id} label` : '', says(s.text) ? `${s.id} text` : ''].filter(Boolean);
        });
        expect(held).toEqual([]);
    });

    it("is marked in the step's own words", () => {
        const plain = (s: string) => s.toLowerCase();
        const wrong = written.flatMap(s => {
            const label = s.goal?.label;
            return label === undefined || plain(`${s.title} ${s.text}`).includes(plain(label)) ? [] : [`${s.id}: ${label}`];
        });
        expect(wrong).toEqual([]);
    });
});
