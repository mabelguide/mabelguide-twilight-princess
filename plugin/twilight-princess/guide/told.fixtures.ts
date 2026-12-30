import {
    createEvaluationContext,
    evaluate,
    type Condition,
    type GameState,
    type ReferenceEntry,
    type ReferenceSection,
} from '@mabelguide/sdk';
import { HIDDEN_SKILLS } from '../collection.js';
import { BAG_SLOTS, bagId, BOTTLE_SLOTS, bottleId } from '../items.js';
import { twilightPrincessPack } from '../pack.js';
import { PLACES } from '../places.js';
import { eventSet } from '../save-flags.js';
import { FIRST_WOLF, RIDER_HAS_HER_FIELD } from './controls.js';
import { manual, reference } from './manual.js';

/* What the Manual says at a moment, word for word, and the names it mustn't say yet. */

const { catalogue } = twilightPrincessPack;
export const isMet = (when: Condition | undefined, state: GameState): boolean =>
    when !== undefined && evaluate(when, state, createEvaluationContext(catalogue, state)) === 'met';
const isTold = (held: { when?: Condition | undefined; revealWhen?: Condition | undefined }, state: GameState): boolean =>
    [held.when, held.revealWhen].every(c => c === undefined || isMet(c, state));
const labels = new Map(catalogue.items.map(i => [i.id, i.label]));
const labelOf = (id: string): string => labels.get(id) ?? id;

const wordsOf = (e: ReferenceEntry, state: GameState): string[] => [
    e.title,
    e.summary ?? '',
    ...(e.notes ?? []),
    ...(e.rows ?? [])
        .filter(r => r.revealWhen === undefined || isMet(r.revealWhen, state))
        .flatMap(r => [r.label, r.detail ?? '', r.short ?? '', ...(r.also ?? []), ...(r.needs ?? []).map(labelOf)]),
];
const pageOf = (id: string): ReferenceSection[] => reference.filter(s => s.id === id);

/** Every line the Manual draws in this state: titles, tips, notes, rows and what a row needs. */
export const linesTold = (state: GameState): string[] =>
    manual.sections
        .filter(page => isTold(page, state))
        .flatMap(page => ('ref' in page ? pageOf(page.ref) : []))
        .flatMap(s => [s.title, s.intro ?? '', ...s.entries.filter(e => isTold(e, state)).flatMap(e => wordsOf(e, state))])
        .filter(line => line !== '');

/* names inside a sentence: its first word has a capital whatever it is */
const namesIn = (text: string): string[] =>
    text.split(/[.!?:]\s+/).flatMap(s => s.split(/\s+/).slice(1).flatMap(w => /^[A-Z][a-z]{2,}/.exec(w)?.[0] ?? []));

const chapters = catalogue.walkthrough?.chapters ?? [];
const chapterWords = (isOpen: boolean, state: GameState): string[] =>
    chapters
        .filter(c => isTold(c, state) === isOpen)
        .flatMap(c => [c.title, ...c.steps.flatMap(s => [s.title, s.text ?? ''])]);
const questWords = (isOpen: boolean, state: GameState): string[] =>
    catalogue.missions.filter(m => isTold(m, state) === isOpen).flatMap(m => [m.title, m.detail ?? '']);

/** Link is who you are; Pieces of Heart and Golden Bugs are lists Items shows from the start; time is a word. */
const KNOWN = ['Link', 'Heart', 'Golden', 'Time'];

/** Names that only the words still held back say. */
const namesHeldBack = (held: readonly string[], told: readonly string[]): string[] => {
    const known = new Set([...KNOWN, ...(told.join(' ').match(/[A-Z][a-z]{2,}/g) ?? [])]);
    return [...new Set(held.flatMap(namesIn))].filter(name => !known.has(name));
};

/** `name: line` for each of these names a line of the Manual says. */
const said = (names: readonly string[], flags: string, state: GameState): string[] => {
    const lines = linesTold(state);
    return [...new Set(names)].flatMap(name => {
        const says = new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, flags);
        return lines.filter(line => says.test(line)).map(line => `${name}: ${line}`);
    });
};

/** Things not held, whatever their capitals. */
export const itemsSaidTooSoon = (state: GameState): string[] => {
    const isHeld = new Set(state.inventory ?? []);
    return said(catalogue.items.filter(i => !isHeld.has(i.id)).map(i => i.label), 'i', state);
};
/** People and places the story and the quests hold back. */
export const namesSaidTooSoon = (state: GameState): string[] => {
    const held = [...chapterWords(false, state), ...questWords(false, state), ...PLACES.map(p => `a ${p.name}`)];
    return said(namesHeldBack(held, chapterWords(true, state)), '', state);
};
/** Who asks for things, while no quest or chapter told says their name. */
export const askersSaidTooSoon = (state: GameState): string[] =>
    said(namesHeldBack(questWords(false, state), [...questWords(true, state), ...chapterWords(true, state)]), '', state);

const holdsAny = (...ids: string[]): Condition => ({ any: ids.map(has => ({ has })) });
/* the plain words a tip has for a thing or a way to fight, and what Link must have for them */
const WAYS: ReadonlyArray<readonly [says: RegExp, has: Condition]> = [
    [/\bclaws?\b/i, holdsAny('clawshot')],
    [/\b(arrows?|bow)\b/i, holdsAny('bow')],
    [/\b(shoot|shots?|fire (a|the|it))\b/i, holdsAny('slingshot', 'bow', 'clawshot')],
    [/\bbombs?\b/i, holdsAny(...BAG_SLOTS.map((_, i) => bagId(i + 1)))],
    [/\bwater bombs?\b/i, holdsAny(...BAG_SLOTS.map((_, i) => `${bagId(i + 1)}-water-bombs`))],
    [/\bbomblings\b/i, holdsAny(...BAG_SLOTS.map((_, i) => `${bagId(i + 1)}-bomblings`))],
    [/\bbottles?\b/i, holdsAny(...BOTTLE_SLOTS.map((_, i) => bottleId(i + 1)))],
    [/\bboots\b/i, holdsAny('iron-boots')],
    [/\blantern\b/i, holdsAny('lantern')],
    [/\bstatue/i, holdsAny('dominion-rod')],
    [/\b(wolf|Midna)/i, FIRST_WOLF],
    [/\bMidna.s field\b/i, RIDER_HAS_HER_FIELD],
    ...Object.entries(HIDDEN_SKILLS).map(([name, flag]) => [new RegExp(`\\b${name}\\b`, 'i'), eventSet(flag)] as const),
];
const isOf = (page: string) => (s: ReferenceSection): boolean => s.id === page;
/** Every line of one page of the Manual that names a tool, a shape or a skill Link has not got, whatever word it has for it. */
export const waysSaidTooSoon = (page: string, state: GameState): string[] => {
    const isHeld = new Set(state.inventory ?? []);
    const notHeld = catalogue.items.filter(i => i.category !== 'holder' && !isHeld.has(i.id)).map(i => i.label);
    const lines = reference.filter(isOf(page)).flatMap(s => s.entries.filter(e => isTold(e, state)).flatMap(e => wordsOf(e, state).map(w => `${e.id}: ${w}`)));
    return lines.filter(line => {
        const words = line.slice(line.indexOf(':') + 1);
        return notHeld.some(l => words.includes(l)) || WAYS.some(([says, has]) => says.test(words) && !isMet(has, state));
    });
};
