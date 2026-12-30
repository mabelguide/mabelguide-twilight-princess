/*! Derived from zeldaret/tp (CC0-1.0): the flags of what the people of these quests asked and gave (d_save_event_bit_labels, d_msg_flow.cpp) */
import { guardNotNull, type CatalogueMission, type Condition, type MissionSection } from '@mabelguide/sdk';
import { eventSet } from '../save-flags.js';
import { placeNamed } from '../story/step.js';
import { chapterReached } from '../story/walkthrough.js';
import { heartGot, heartPinId, HEARTS, isHeartOpen } from './hearts.js';
import { poePinId } from './poes.js';
import { placeSeen, revealWhen, VANILLA } from './row.js';
import { stonePinId, wolfPinId, WOLVES } from './wolves.js';

/*
 * The Side Quests tab: who wants the bugs and the souls, the wolves that teach, and the people who pay
 * with a Piece of Heart. What is left stands first. The app has no reward line that waits, so a quest
 * is two: one to do, and one done, which says what it gave.
 */

const FOUND = 'Done';
const WOLF_SECTION = 'Golden wolves';
const COLLECT_SECTION = 'Collectors';
const HEART_SECTION = 'Pays with a Piece of Heart';

type Quest = Omit<CatalogueMission, 'group' | 'when' | 'section' | 'reward'> & {
    readonly section: string;
    readonly gave: string;
};

/* the quest while it is left, then the same one done */
const leftAndDone = ({ section, gave, ...quest }: Quest): { left: CatalogueMission; done: CatalogueMission } => ({
    left: { ...quest, group: 'side', section, when: { all: [VANILLA, { not: quest.done }] } },
    done: {
        id: `${quest.id}-done`,
        title: quest.title,
        group: 'side',
        section: FOUND,
        where: quest.where,
        reward: gave,
        done: quest.done,
        when: { all: [VANILLA, quest.done] },
        ...(quest.revealWhen ? { revealWhen: quest.revealWhen } : {}),
    },
});

const wolfQuests: Quest[] = WOLVES.map(w => ({
    id: `wolf-${w.id}`,
    title: `The howling stone: ${placeNamed(w.stone.in).name}`,
    section: WOLF_SECTION,
    where: `${w.stone.in}, ${w.stone.where}; then ${w.wolf.in}, ${w.wolf.where}`,
    detail: 'Howl back what the stone sings, as a wolf. Then go to the golden wolf as yourself, sword in hand.',
    steps: [
        { id: 'howl', label: `Howl at the stone, ${w.stone.where}`, done: { any: [w.howled, w.met] } },
        { id: 'meet', label: `Meet the golden wolf: ${w.wolf.in}`, done: w.met },
    ],
    pins: [
        { when: { not: w.howled }, pinId: stonePinId(w), locationId: placeNamed(w.stone.in).id },
        { pinId: wolfPinId(w), locationId: placeNamed(w.wolf.in).id },
    ],
    done: w.met,
    gave: 'The next Hidden Skill',
    /* both places are named: the later of the two holds it back */
    ...revealWhen(placeSeen(w.stone.in), placeSeen(w.wolf.in)),
}));

const JOVANI = { met: eventSet(0x3880), firstReward: eventSet(0x5510), cured: eventSet(0x3820) };
const SOULS = 60;
const FIRST_SOULS = 20;
const BUGS = 24;
const FIRST_BUG_PAID = eventSet(0x5001);
const allBugs: Condition = { counter: 'bugsGiven', gte: BUGS };

const collectors: Quest[] = [
    {
        id: 'jovani',
        title: 'Jovani’s curse',
        section: COLLECT_SECTION,
        where: 'Castle Town, the house under the alley of the cats',
        detail: 'Bring Jovani the souls of Poes. Dig in beside the wall as a wolf. Most Poes outdoors come only at night; those in dungeons and caves are always there.',
        progress: { counter: 'poeSouls', target: SOULS },
        steps: [
            { id: 'twenty', label: `Show Jovani ${FIRST_SOULS} souls`, done: { any: [JOVANI.firstReward, JOVANI.cured] } },
            { id: 'sixty', label: `Show Jovani all ${SOULS}`, done: JOVANI.cured },
        ],
        pins: [{ pinId: poePinId(9, 0x1f), locationId: placeNamed("Jovani's House").id }],
        done: JOVANI.cured,
        gave: 'Great Fairy’s Tears, with the bottle, for the first 20, and 200 rupees at a visit after all 60',
        revealWhen: JOVANI.met,
    },
    {
        id: 'agitha',
        title: 'Guests for Agitha’s ball',
        section: COLLECT_SECTION,
        where: "Castle Town, Agitha's Castle",
        detail: 'Give Agitha the Golden Bugs one at a time. Each pays rupees, and the second of a pair pays more, so go with room in your wallet.',
        progress: { counter: 'bugsGiven', target: BUGS },
        steps: [
            { id: 'first', label: 'Give the first bug', done: { any: [FIRST_BUG_PAID, allBugs] } },
            { id: 'all', label: `Give all ${BUGS}`, done: allBugs },
        ],
        done: allBugs,
        gave: 'The Big Wallet for the first bug, and the Giant Wallet for the last',
        revealWhen: chapterReached('lanayru-tears'),
    },
];

/** The pieces that are someone's prize: what to do is the row's own words. */
const PAID: ReadonlyArray<readonly [heart: string, title: string]> = [
    ['goats', 'Fado’s goats against the clock'],
    ['talo-archery', 'Talo’s archery lesson'],
    ['spring-water', 'Water for the tired Goron'],
    ['charlo', 'Alms for Charlo'],
    ['plumm', 'Plumm’s fruit game'],
    ['sled-race', 'Two races down the mountain'],
    ['twenty-cats', 'Twenty cats to talk to'],
];
const paid: Quest[] = PAID.map(([id, title]) => {
    const heart = HEARTS.find(h => h.id === id);
    guardNotNull(heart, `no piece is called ${id}`);
    /* a dungeon that must be over holds the quest back, so it goes unsaid */
    const needs = heart.also?.filter(n => !n.endsWith(' done')).join(', ');
    return {
        id: `heart-${id}`,
        title,
        section: HEART_SECTION,
        where: heart.in,
        ...(needs ? { needsText: needs } : {}),
        detail: heart.where,
        pins: [{ pinId: heartPinId(heart), locationId: placeNamed(heart.in).id }],
        done: heartGot(heart),
        gave: 'A Piece of Heart',
        ...revealWhen(placeSeen(heart.in), isHeartOpen(heart)),
    };
});

const quests = [...collectors, ...wolfQuests, ...paid].map(leftAndDone);

export const sideMissions: CatalogueMission[] = [...quests.map(q => q.left), ...quests.map(q => q.done)];
/* a section waits for the first of its quests that can be told, or a new game shows a page of "?" */
export const sideSections: MissionSection[] = [
    { section: COLLECT_SECTION, revealWhen: { any: [chapterReached('lanayru-tears'), JOVANI.met] } },
    {
        section: WOLF_SECTION,
        note: 'Each teaches the next skill of the list, whichever you meet first.',
        revealWhen: chapterReached('gorons'),
    },
    { section: HEART_SECTION, revealWhen: chapterReached('gorons') },
];
