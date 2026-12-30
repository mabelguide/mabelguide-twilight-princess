/*! Derived from zeldaret/tp (CC0-1.0): how the game keeps its tears, souls, bugs, warps and clock (d_a_obj_drop.cpp, d_a_e_po.cpp, d_meter_map.cpp, d_kankyo.cpp); and from encounter/aurora (MIT, Copyright (c) 2022 Luke Street), the library Dusklight reads a pad through: what a pad's buttons are taken for (pad.cpp) */
import type { ReferenceEntry, ReferenceSection } from '@mabelguide/sdk';
import { eventSet } from '../save-flags.js';
import { FIRST_WOLF, TURNS_AT_WILL } from './controls.js';

const ENTRIES: readonly ReferenceEntry[] = [
    {
        id: 'works-tears',
        title: 'The vessel and its tears',
        summary: 'Where the twilight lies, dark insects hold the light. Each you beat leaves one tear, and a full vessel brings the land back.',
        notes: ['Your senses show the insects; the game’s map marks them.', 'A tear you have taken stays taken, and each also fills a heart.'],
        revealWhen: { any: [eventSet(0x1380), eventSet(0x0610)] },
    },
    {
        id: 'works-poes',
        title: 'Ghosts and their souls',
        summary: 'A Poe carries one soul, and only a wolf can take it. There are 60, and someone pays for 20 and for them all.',
        notes: ['Outdoors most come only at night. In dungeons and caves they are always there.', 'A Poe whose soul you have never comes back.'],
        revealWhen: { any: [{ counter: 'poeSouls', gte: 1 }, eventSet(0x0c02)] },
    },
    {
        id: 'works-bugs',
        title: 'Golden bugs',
        summary: 'Twelve kinds, two of each. They glitter, and you can hear them. Someone will pay for each one, and more for a pair.',
        notes: ['Some sit too high to reach. What flies out and comes back can bring them down.', 'A bug you’ve given stays counted.'],
    },
    {
        id: 'works-warping',
        title: 'Warping',
        summary: 'Midna can take you from place to place, as a wolf. Call her, or press Z on the game’s big map, and pick a portal.',
        notes: ['A portal opens where you beat the Shadow Beasts that came out of it.', 'It can’t be done inside, or where people are looking.'],
        revealWhen: TURNS_AT_WILL,
    },
    {
        id: 'works-wolf',
        title: 'Two shapes',
        summary: 'A wolf runs faster, digs, follows scents and talks with animals. It has no shield, and each hit costs twice as much.',
        revealWhen: FIRST_WOLF,
    },
    {
        id: 'works-hearts',
        title: 'Pieces of Heart',
        summary: 'Five make a new heart, not four. A great foe leaves a whole one.',
    },
    {
        id: 'works-night',
        title: 'Day and night',
        summary: 'Time passes in the open and stands still in caves and dungeons. Some things come only by night.',
    },
    {
        id: 'works-saving',
        title: 'Saving',
        summary: 'You can save nearly anywhere from the Collection screen. In a dungeon you start again at its door, with all you had found.',
    },
    {
        id: 'works-dusklight',
        title: 'Dusklight’s buttons',
        summary: 'On the PC the pad’s buttons are the GameCube’s, by where they sit on your own pad until you change them in the port’s Settings.',
        notes: [
            'A is the bottom one of the four and B the right one; X is the left and Y the top. On an Xbox pad X and B change places.',
            'Z is the right shoulder button, and L and R are the two triggers.',
            'No key of a keyboard does anything until you give it a job in Settings.',
        ],
    },
];

export const HOW_IT_WORKS: ReferenceSection = {
    id: 'how-it-works',
    title: 'How it works',
    badge: '',
    intro: 'What the game leaves you to work out.',
    entries: [...ENTRIES],
};
