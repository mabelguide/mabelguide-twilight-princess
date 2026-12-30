/*! Derived from zeldaret/tp (CC0-1.0): that a room's visited bit, a boss's fall and a piece's own bit are kept in the save (d_com_inf_game.cpp's dComIfGs_onVisitedRoom, d_save.h's dSv_memBit_c, d_a_obj_bosswarp.cpp) */
import { guard, type Condition } from '@mabelguide/sdk';
import { PLACES } from '../places.js';
import { eventSet, itemGot } from '../save-flags.js';

/*
 * How a step of the story is written: what to do, what in the save says it is done, and where it
 * ends. The place's spot comes from the player's disc (tools/goal-pins.ts); here it is only named, by what
 * the disc calls the thing that stands there.
 */

/** Something the disc places in a room, on one story layer where it stands in several spots. */
export interface Placed {
    /** what the disc calls it: `Seira` */
    readonly thing: string;
    readonly room: number;
    /** the layer's digit, '' for what is always there; left out, any */
    readonly layer?: string;
    /** the first the disc lists is the one, where others of the name stand elsewhere */
    readonly isFirst?: true;
}
/** The way out to another place, by that place's name. */
interface WayOut {
    readonly wayTo: string;
}
/** A chest, by its save table and number. */
interface InChest {
    readonly chest: readonly [table: number, no: number];
}
/** The one door in the place that leads to its boss. */
interface BossDoor {
    readonly bossDoor: true;
}
export type Spot = Placed | WayOut | InChest | BossDoor;

export interface Goal {
    /** the name of the place whose map it is on */
    readonly in: string;
    /** what the Map writes at it: words the step says too */
    readonly label: string;
    readonly at: Spot;
}

export interface StoryStep {
    readonly id: string;
    readonly title: string;
    readonly text: string;
    /** any one of these says it is done; a step with none is told and never ticked */
    readonly done?: readonly Condition[];
    readonly needs?: readonly string[];
    /** where it ends: a spot, or the place's name alone where no one spot is right */
    readonly goal?: Goal;
    readonly place?: string;
    /** can be done before the steps above it, so it says nothing of them */
    readonly isLoose?: true;
    /** the story goes on without it: ticked by its own moment alone, and never a chapter's last step */
    readonly isOptional?: true;
    /** its title names who waits there: held back until this */
    readonly revealWhen?: Condition;
}

export interface StoryChapter {
    readonly id: string;
    readonly title: string;
    readonly place: string;
    readonly steps: readonly StoryStep[];
}

export const placeNamed = (name: string) => {
    const place = PLACES.find(p => p.name === name);
    guard(place, `no place is called "${name}"`);
    return place;
};

export const event = eventSet;
export const got = itemGot;

/** Item numbers the story rests on that Items has no row for. */
export const ITEM = {
    ordonSword: 0x28,
    masterSword: 0x29,
    ordonShield: 0x2a,
    zoraArmor: 0x31,
    coralEarring: 0x3d,
    woodenSword: 0x3f,
    boomerang: 0x40,
    spinner: 0x41,
    ballAndChain: 0x42,
    bow: 0x43,
    clawshot: 0x44,
    ironBoots: 0x45,
    dominionRod: 0x46,
    doubleClawshots: 0x47,
    lantern: 0x48,
    lightSword: 0x49,
    fishingRod: 0x4a,
    slingshot: 0x4b,
    renadosLetter: 0x80,
    invoice: 0x81,
    woodenStatue: 0x82,
    iliasCharm: 0x83,
    horseCall: 0x84,
    aurusMemo: 0x90,
    asheisSketch: 0x91,
    skyBook: 0xe9,
    filledSkyBook: 0xeb,
    bedroomKey: 0xf6,
    keyShard1: 0xf9,
    keyShard2: 0xfa,
    keyShard3: 0xfb,
    campKey: 0xfc,
    faronKey: 0xfe,
} as const;

/** The save table each dungeon's bits are in. */
export const DUNGEON = {
    forest: 16,
    mines: 17,
    lakebed: 18,
    arbiters: 19,
    snowpeak: 20,
    time: 21,
    city: 22,
    palace: 23,
    castle: 24,
} as const;

/** The table of the rooms walked in, of each place the story looks at. */
export const ROOMS_OF = {
    sewers: 5,
    lostWoods: 8,
    kakarikoHouses: 12,
    zorasDomain: 14,
    lakeHylia: 16,
    desert: 18,
    forest: 22,
    mines: 23,
    lakebed: 24,
    arbiters: 25,
    snowpeak: 26,
    time: 27,
    city: 28,
    palace: 29,
    castle: 30,
    goronHall: 31,
    hiddenVillage: 34,
} as const;
/** The rooms of a boss and a miniboss, in every dungeon but the last two. */
export const BOSS_ROOM = 50;
export const MINIBOSS_ROOM = 51;
