import { guardNotNull, type Condition } from '@mabelguide/sdk';
import { placeNamed } from '../story/step.js';
import { chapterReached } from '../story/walkthrough.js';

/*
 * What the four lists of things to look for share: a place, what it takes, and when both may be told.
 * The spot comes from the player's disc (tools/side-pins.ts); here it is only named, by its pin.
 */

export interface SideRow {
    /** the place whose map its pin is on */
    readonly in: string;
    /** the place above it, where its own is a hole with no name: the app heads the row by that one, and
     * the pin stays on the hole's own map */
    readonly under?: string;
    /** where and how; of what is no item, only here */
    readonly where: string;
    /** items it takes, by catalogue id */
    readonly needs?: readonly string[];
    /** what else it takes */
    readonly also?: readonly string[];
}

/** Only the original game: in a shuffled one, or where nothing says which, no place is right. */
export const VANILLA: Condition = { variant: 'vanilla' };
export const NOT_VANILLA: Condition = { not: VANILLA };

/** The chapter that first takes Link to a place: until then its name is not told. Ordon and Faron
 * Woods are where the game starts. */
const FIRST_SEEN: ReadonlyArray<readonly [chapter: string, places: readonly string[]]> = [
    ['forest-temple', ['Forest Temple']],
    ['eldin-tears', ['Hyrule Field', 'Kakariko Village', 'Kakariko Graveyard', 'Abandoned House', 'Kakariko Gorge Cavern', 'Goron Stockcave']],
    ['gorons', ['Death Mountain Trail']],
    ['goron-mines', ['Goron Mines']],
    [
        'lanayru-tears',
        [
            'Castle Town', 'Outside Castle Town, west', 'Outside Castle Town, south', 'Outside Castle Town, east',
            "Jovani's House", 'Lake Hylia', 'Lanayru Spring', 'Lake Hylia Cavern', "Upper Zora's River", "Zora's Domain",
            'Fishing Hole', 'Ice Cavern',
        ],
    ],
    ['lakebed-temple', ['Lakebed Temple']],
    ['sacred-grove', ['Lost Woods', 'Sacred Grove']],
    ['desert', ['Gerudo Desert', 'Bulblin Camp', 'Cave of Ordeals']],
    ['arbiters-grounds', ["Arbiter's Grounds"]],
    ['snow', ['Snowpeak']],
    ['snowpeak-ruins', ['Snowpeak Ruins']],
    ['temple-of-time', ['Temple of Time', 'Sacred Grove, the old temple']],
    ['lost-memory', ['Hidden Village']],
    ['city-in-the-sky', ['City in the Sky']],
    ['palace-of-twilight', ['Palace of Twilight']],
];
const OPEN_FROM_THE_START = ['Ordon Village', 'Ordon Ranch', 'Ordon Spring', 'Faron Woods'];

export function placeSeen(name: string): Condition | undefined {
    if (OPEN_FROM_THE_START.includes(name)) return undefined;
    const chapter = FIRST_SEEN.find(([, places]) => places.includes(name))?.[0];
    guardNotNull(chapter, `nothing says when "${name}" is first seen`);
    return chapterReached(chapter);
}

/** Told once all of these hold; at once where there are none. */
export function revealWhen(...conditions: ReadonlyArray<Condition | undefined>): { revealWhen?: Condition } {
    const [only, ...more] = conditions.flatMap(c => (c ? [c] : []));
    if (!only) return {};
    return { revealWhen: more.length === 0 ? only : { all: [only, ...more] } };
}

/** A row's place, its spot and what it takes, as the app's list draws them. */
export function sideEntry(row: SideRow, pinId: string, opens?: Condition) {
    const place = placeNamed(row.under ?? row.in);
    const revealed = revealWhen(placeSeen(row.under ?? row.in), opens);
    return {
        locationId: place.id,
        locationName: place.name,
        ...(row.under ? {} : { pinId }),
        where: row.where,
        ...(row.needs ? { needItems: [...row.needs] } : {}),
        ...(row.also ? { needs: [[...row.also]] } : {}),
        ...revealed,
        when: VANILLA,
    };
}
