/*! Derived from zeldaret/tp (CC0-1.0): the bits the collection screens read (d_menu_insect.cpp, d_menu_skill.cpp, d_menu_letter.cpp, d_menu_fishing.cpp), and from TwilitRealm/dusklight (CC0-1.0): the numbers of the story flags among them (src/dusk/imgui/ImGuiEventFlags.hpp) */
import {
    evaluate,
    guardNotNull,
    type Bytes,
    type CatalogueCounter,
    type CollectibleEntry,
    type CollectibleSet,
    type Condition,
} from '@mabelguide/sdk';
import { BUG_SPOTS, bugPinId } from './side/bugs.js';
import { heartEntries } from './side/hearts.js';
import { poeEntries } from './side/poes.js';
import { NOT_VANILLA, sideEntry, VANILLA } from './side/row.js';
import { EVENTS } from './items.js';
import { SAVE } from './save-block.js';
import { eventSet, itemGot, letterGot, saveFlags } from './save-flags.js';

/*
 * The collections, each row ticked by the game's own bit for it. Where a thing is, a row says in the
 * original game only: shuffled, or with nothing to say which it is, it would be somewhere else.
 */

interface Bug {
    readonly id: string;
    readonly name: string;
    /** the item numbers and the flags of its being given away: male, then female */
    readonly itemNos: readonly [number, number];
    readonly given: readonly [number, number];
}
const bug = (name: string, male: number, givenMale: number, givenFemale: number): Bug => ({
    id: name.toLowerCase().replace(/ /g, '-'),
    name,
    itemNos: [male, male + 1],
    given: [givenMale, givenFemale],
});

/** In the order the game's own page lists them. */
export const BUGS: readonly Bug[] = [
    bug('Ant', 0xd4, 0x3301, 0x3480),
    bug('Dayfly', 0xd6, 0x3440, 0x3420),
    bug('Beetle', 0xc0, 0x3110, 0x3108),
    bug('Mantis', 0xcc, 0x3201, 0x3380),
    bug('Stag Beetle', 0xc4, 0x3101, 0x3280),
    bug('Pill Bug', 0xca, 0x3204, 0x3202),
    bug('Butterfly', 0xc2, 0x3104, 0x3102),
    bug('Ladybug', 0xce, 0x3340, 0x3320),
    bug('Snail', 0xd0, 0x3310, 0x3308),
    bug('Phasmid', 0xc8, 0x3210, 0x3208),
    bug('Grasshopper', 0xc6, 0x3240, 0x3220),
    bug('Dragonfly', 0xd2, 0x3304, 0x3302),
];
const SEXES = ['male', 'female'] as const;
export const bugIcon = (id: string, sex: (typeof SEXES)[number]): string => `bug-${id}-${sex}`;

const bugRows = (by: (b: Bug, i: 0 | 1) => Condition) =>
    BUGS.flatMap(b =>
        ([0, 1] as const).map(i => ({
            id: `${b.id}-${SEXES[i]}`,
            name: `${b.name}, ${SEXES[i]}`,
            icon: bugIcon(b.id, SEXES[i]),
            collectedBy: by(b, i),
        })),
    );

/** The story flag of each Hidden Skill, in the order they are taught. */
export const HIDDEN_SKILLS = {
    'Ending Blow': 0x2904,
    'Shield Attack': 0x2908,
    'Back Slice': 0x2902,
    'Helm Splitter': 0x2901,
    'Mortal Draw': 0x2a80,
    'Jump Strike': 0x2a40,
    'Great Spin': 0x2a20,
} as const;
export type SkillName = keyof typeof HIDDEN_SKILLS;
const SKILLS = Object.entries(HIDDEN_SKILLS);

/** Who each letter is from, by its number. Two of Ooccoo's are one letter told two ways: which comes
 * depends on whether her son was met, and never both. */
const LETTERS: ReadonlyArray<readonly [from: string, nos: readonly number[]]> = [
    ['Renado', [0]],
    ['Ooccoo', [1, 2]],
    ['The Postman', [3]],
    ['Kakariko Goods', [4]],
    ['Barnes, the first', [5]],
    ['Barnes, the second', [6]],
    ['Barnes Bombs', [7]],
    ['Malo Mart', [8]],
    ['Telma', [9]],
    ['Purlo', [10]],
    ['Purlo Jr.', [11]],
    ['Agitha', [12]],
    ['Lanayru Tourism', [13]],
    ['Shad', [14]],
    ['Yeta', [15]],
];

interface Fish {
    readonly id: string;
    readonly name: string;
}
/** By the save's own number of each. */
export const FISH: readonly Fish[] = [
    { id: 'bass', name: 'Hyrule Bass' },
    { id: 'loach', name: 'Hylian Loach' },
    { id: 'pike', name: 'Hylian Pike' },
    { id: 'catfish', name: 'Ordon Catfish' },
    { id: 'reekfish', name: 'Reekfish' },
    { id: 'greengill', name: 'Greengill' },
];
export const fishIcon = (id: string): string => `fish-${id}`;
const fishCount = (id: string): string => `fish-${id}`;

const slug = (name: string): string => name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '');

type Entry = CollectibleEntry & { collectedBy: Condition };

/** The same rows twice: with where to look in the original game, and in any other without. */
const placed = (entries: readonly Entry[], where: (e: Entry) => Partial<CollectibleEntry>): Entry[] => [
    ...entries.map(e => ({ ...e, ...where(e), when: VANILLA })),
    ...entries.map(e => ({ ...e, id: `${e.id}-anywhere`, when: NOT_VANILLA })),
];
const bugWhere = ({ id }: Entry): Partial<CollectibleEntry> => {
    const spot = BUG_SPOTS[id];
    guardNotNull(spot, `nothing says where the bug ${id} is`);
    return sideEntry(spot, bugPinId(id));
};
const SKILL_ORDER = 'Each golden wolf teaches the next skill of this list, whichever you meet first. Side Quests has the stones that call them.';
const FIRST_SKILL = 'The golden wolf before the Forest Temple teaches it. You can’t go by without it.';

/** All a list of places can say where the places aren't the game's own. */
const elsewhere = (noun: string): CollectibleEntry => ({
    id: 'elsewhere',
    name: `Any ${noun} may be anywhere here`,
    where: 'Things are shuffled in this game, or nothing says whether they are, so no place is told.',
    when: NOT_VANILLA,
});

const COUNTERS = ['heartPiecesFound', 'poeSouls', 'goldenBugs', 'bugsGiven', 'hiddenSkills', 'letters', 'fishKinds'] as const;
interface Collection {
    readonly id: string;
    readonly title: string;
    readonly noun: string;
    readonly icon: string;
    readonly entries: Entry[];
    /** said in its rows' place in a shuffled game */
    readonly elsewhere?: CollectibleEntry;
    readonly revealWhen?: Condition;
}

const SETS: Readonly<Record<(typeof COUNTERS)[number], Collection>> = {
    heartPiecesFound: {
        id: 'pieces-of-heart',
        title: 'Pieces of Heart',
        noun: 'Piece of Heart',
        icon: 'heart-piece',
        entries: heartEntries(),
        elsewhere: elsewhere('piece'),
    },
    poeSouls: {
        id: 'poe-souls',
        title: 'Poe Souls',
        noun: 'Poe Soul',
        icon: 'poe-soul',
        entries: poeEntries(),
        elsewhere: elsewhere('soul'),
    },
    goldenBugs: {
        id: 'golden-bugs',
        title: 'Golden Bugs',
        noun: 'Golden Bug',
        icon: bugIcon('beetle', 'male'),
        entries: placed(bugRows((b, i) => itemGot(b.itemNos[i])), bugWhere),
    },
    bugsGiven: {
        id: 'bugs-given',
        title: 'Bugs given to Agitha',
        noun: 'bug given to Agitha',
        icon: bugIcon('butterfly', 'female'),
        entries: bugRows((b, i) => eventSet(b.given[i])),
        revealWhen: eventSet(EVENTS.metAgitha),
    },
    hiddenSkills: {
        id: 'hidden-skills',
        title: 'Hidden Skills',
        noun: 'Hidden Skill',
        icon: 'scroll',
        entries: placed(
            SKILLS.map(([name, flag]) => ({ id: slug(name), name, icon: 'scroll', collectedBy: eventSet(flag) })),
            ({ id }) => ({ locationName: 'From a golden wolf', where: id === 'ending-blow' ? FIRST_SKILL : SKILL_ORDER }),
        ),
    },
    letters: {
        id: 'letters',
        title: 'Letters',
        noun: 'letter',
        icon: 'letters',
        entries: LETTERS.map(([from, nos]) => ({
            id: slug(from),
            name: `From ${from}`,
            icon: 'letters',
            collectedBy: { any: nos.map(letterGot) },
        })),
    },
    fishKinds: {
        id: 'fish',
        title: 'Fish caught',
        noun: 'kind of fish',
        icon: fishIcon('bass'),
        entries: FISH.map(f => ({
            id: f.id,
            name: f.name,
            icon: fishIcon(f.id),
            collectedBy: { counter: fishCount(f.id), gte: 1 },
        })),
    },
};

export const collectibles = (): CollectibleSet[] =>
    COUNTERS.map(counter => {
        const { elsewhere: told, entries, ...set } = SETS[counter];
        return { ...set, counter, entries: told ? [...entries, told] : entries };
    });

/* a row told two ways is one thing */
const rowsOf = (entries: readonly Entry[]): Entry[] => entries.filter(e => e.when !== NOT_VANILLA);

export const collectionCounters = (): CatalogueCounter[] => [
    ...COUNTERS.map((id): CatalogueCounter => {
        const { title, icon, entries, revealWhen } = SETS[id];
        return { id, label: title, icon, max: rowsOf(entries).length, ...(revealWhen ? { revealWhen } : {}) };
    }),
    ...FISH.map(f => ({ id: fishCount(f.id), label: f.name, icon: fishIcon(f.id), amount: true as const })),
];

/** How many of each collection's rows are ticked, by the rows' own conditions. */
export function collectionCounts(save: Bytes): Record<string, number> {
    const fish = Object.fromEntries(
        FISH.map((f, i) => [fishCount(f.id), save.readUInt16BE(SAVE.fish + i * 2)]),
    );
    const state = {
        phase: 'in_stage' as const,
        provenance: { source: 'ram' as const, asOf: 0 },
        locationId: '',
        position: null,
        flagSets: saveFlags(save),
        counters: fish,
        objectives: {},
        flags: {},
    };
    return {
        ...fish,
        ...Object.fromEntries(
            COUNTERS.map(id => [
                id,
                rowsOf(SETS[id].entries).filter(e => evaluate(e.collectedBy, state) === 'met').length,
            ]),
        ),
    };
}
