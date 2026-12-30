/*! Derived from TwilitRealm/dusklight (CC0-1.0): the stage files and rooms of each place (src/dusk/map_loader_definitions.h), and from zeldaret/tp (CC0-1.0): the title's scene (dComIfG_changeOpeningScene, d_com_inf_game.cpp) */
import { guardNotNull } from '@mabelguide/sdk';

/*
 * Where Link is, as a location of the registry: a stage file, or some of its rooms where one file
 * holds several places (every house of Ordon is one stage). Names say where a place is and never who
 * waits in it. registry/games/twilight-princess/manifest.json lists the same ids and names
 * (registry.test.ts).
 */

export interface Place {
    readonly id: string;
    readonly name: string;
    readonly stage: string;
    /** the stage's rooms it is; left out, all of them */
    readonly rooms?: readonly number[];
    /** its rooms are loaded apart, on the same ground or with no floor numbers of the game's own: a
     * map each, named here (or by number); one left out of the names gets none */
    readonly roomNames?: Readonly<Record<number, string>> | 'numbered';
    /** its rooms whose collision runs on where nobody can stand (under the houses, over the hills):
     * their ground is cut to the game's own map of them (tools/own-map.ts) */
    readonly cutRooms?: readonly number[];
}

export const MENUS = { id: 'menus', name: 'Menus' } as const;

export const placeId = (name: string): string =>
    name
        .toLowerCase()
        .replace(/'/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

const at = (
    name: string,
    stage: string,
    rooms?: readonly number[],
    roomNames?: Place['roomNames'],
    cutRooms?: Place['cutRooms'],
): Place => ({
    id: placeId(name),
    name,
    stage,
    ...(rooms ? { rooms } : {}),
    ...(roomNames ? { roomNames } : {}),
    ...(cutRooms ? { cutRooms } : {}),
});

export const PLACES: readonly Place[] = [
    at('Hyrule Field', 'F_SP121'),
    /* Ordon */
    at('Ordon Village', 'F_SP103', undefined, { 0: 'Village', 1: "Outside Link's House" }, [0, 1]),
    at('Ordon Ranch', 'F_SP00'),
    at('Ordon Spring', 'F_SP104'),
    at("Bo's House", 'R_SP01', [0]),
    at("Sera's Sundries", 'R_SP01', [1]),
    at("Jaggle's House", 'R_SP01', [2]),
    at("Link's House", 'R_SP01', [4, 7], { 4: 'House', 7: 'Basement' }),
    at("Rusl's House", 'R_SP01', [5]),
    /* Faron */
    at('Faron Woods', 'F_SP108'),
    at('Faron Woods Cave', 'D_SB10'),
    at("Coro's House", 'R_SP108'),
    at('Lost Woods', 'F_SP117', [3]),
    at('Sacred Grove', 'F_SP117', [1]),
    at('Sacred Grove, the old temple', 'F_SP117', [2]),
    /* Eldin */
    at('Kakariko Village', 'F_SP109'),
    at('Kakariko Graveyard', 'F_SP111'),
    at('Death Mountain Trail', 'F_SP110'),
    at('Hidden Village', 'F_SP128'),
    at("Renado's Sanctuary", 'R_SP109', [0]),
    at("Renado's Sanctuary, basement", 'R_SP209'),
    at("Barnes' Bombs", 'R_SP109', [1]),
    at('Elde Inn', 'R_SP109', [2]),
    at('Malo Mart, Kakariko Village', 'R_SP109', [3]),
    at('Lookout Tower', 'R_SP109', [4]),
    at('Bomb Warehouse', 'R_SP109', [5]),
    at('Abandoned House', 'R_SP109', [6]),
    at("Goron Elder's Hall", 'R_SP110'),
    /* Lanayru */
    at(
        'Castle Town',
        'F_SP116',
        undefined,
        { 0: 'Central', 1: 'North', 2: 'West', 3: 'South', 4: 'East' },
        [0, 1, 2, 3, 4],
    ),
    at('Outside Castle Town, west', 'F_SP122', [8]),
    at('Outside Castle Town, south', 'F_SP122', [16]),
    at('Outside Castle Town, east', 'F_SP122', [17]),
    at('Castle Town Sewers', 'R_SP107'),
    at("Telma's Bar", 'R_SP116', [5]),
    at('Secret Passage', 'R_SP116', [6]),
    at('Malo Mart, Castle Town', 'R_SP160', [0]),
    at("Fanadi's Palace", 'R_SP160', [1]),
    at('Medical Clinic', 'R_SP160', [2]),
    at("Agitha's Castle", 'R_SP160', [3]),
    at('Goron Shop', 'R_SP160', [4]),
    at("Jovani's House", 'R_SP160', [5]),
    at('STAR Tent', 'R_SP161'),
    at("Zora's River", 'F_SP112'),
    at("Zora's Domain", 'F_SP113', undefined, { 0: 'Throne room', 1: 'Waterfall' }),
    at("Upper Zora's River", 'F_SP126'),
    at('Fishing Hole', 'F_SP127'),
    at("Hena's Cabin", 'R_SP127'),
    at('Lake Hylia', 'F_SP115', [0]),
    at('Lanayru Spring', 'F_SP115', [1]),
    at("Impaz's House", 'R_SP128'),
    /* the desert and the mountain */
    at('Gerudo Desert', 'F_SP124'),
    /* its rooms 0 and 2 are leftovers no exit is seen to use */
    at('Bulblin Camp', 'F_SP118', undefined, { 1: 'Entrance', 3: 'Inner camp' }),
    at('Mirror Chamber', 'F_SP125'),
    at('Snowpeak', 'F_SP114', undefined, { 0: 'Lower slope', 1: 'Upper slope', 2: 'Cave' }),
    /* the dungeons: a boss's or a miniboss's room is a stage of its own */
    at('Forest Temple', 'D_MN05'),
    at("Forest Temple, boss's room", 'D_MN05A'),
    at("Forest Temple, miniboss's room", 'D_MN05B'),
    at('Goron Mines', 'D_MN04'),
    at("Goron Mines, boss's room", 'D_MN04A'),
    at("Goron Mines, miniboss's room", 'D_MN04B'),
    at('Lakebed Temple', 'D_MN01', undefined, undefined, [2]),
    at("Lakebed Temple, boss's room", 'D_MN01A'),
    at("Lakebed Temple, miniboss's room", 'D_MN01B'),
    at("Arbiter's Grounds", 'D_MN10'),
    at("Arbiter's Grounds, boss's room", 'D_MN10A'),
    at("Arbiter's Grounds, miniboss's room", 'D_MN10B'),
    at('Snowpeak Ruins', 'D_MN11'),
    at("Snowpeak Ruins, boss's room", 'D_MN11A'),
    at("Snowpeak Ruins, miniboss's room", 'D_MN11B'),
    at('Temple of Time', 'D_MN06'),
    at("Temple of Time, boss's room", 'D_MN06A'),
    at("Temple of Time, miniboss's room", 'D_MN06B'),
    at('City in the Sky', 'D_MN07'),
    at("City in the Sky, boss's room", 'D_MN07A'),
    at("City in the Sky, miniboss's room", 'D_MN07B'),
    at('Palace of Twilight', 'D_MN08'),
    at('Palace of Twilight, throne room', 'D_MN08A'),
    at("Palace of Twilight, first miniboss's room", 'D_MN08B'),
    at("Palace of Twilight, second miniboss's room", 'D_MN08C'),
    at("Palace of Twilight, boss's rooms", 'D_MN08D', undefined, 'numbered'),
    at('Hyrule Castle', 'D_MN09'),
    at('Hyrule Castle, throne room', 'D_MN09A'),
    at('Hyrule Castle, outside', 'D_MN09B'),
    at('Hyrule Castle, last battle', 'D_MN09C'),
    /* caves and holes */
    at('Ice Cavern', 'D_SB00'),
    at('Cave of Ordeals', 'D_SB01', undefined, 'numbered'),
    at('Kakariko Gorge Cavern', 'D_SB02'),
    at('Lake Hylia Cavern', 'D_SB03'),
    at('Goron Stockcave', 'D_SB04'),
    at('Grotto 1', 'D_SB05'),
    at('Grotto 2', 'D_SB06'),
    at('Grotto 3', 'D_SB07'),
    at('Grotto 4', 'D_SB08'),
    at('Grotto 5', 'D_SB09'),
    /* one scene each */
    at('Bridge of Eldin', 'F_SP102'),
    at('Great Bridge of Hylia', 'F_SP123'),
    at('Howling Place', 'F_SP200'),
    at('A vision', 'R_SP300'),
    at('A memory of the castle', 'R_SP301'),
];

/** The film the title plays. */
const TITLE_FILM_STAGE = 'S_MV000';
/**
 * The title's scene is the Bridge of Eldin's own stage, which is played too: only the layer it is
 * opened on tells the two apart. The port's launcher and the file select lie over this same scene.
 */
export const TITLE_SCENE = { stage: 'F_SP102', layer: 10 } as const;

export const isTitle = (stage: string, layer: number): boolean =>
    stage === TITLE_FILM_STAGE || (stage === TITLE_SCENE.stage && layer === TITLE_SCENE.layer);

/** A dungeon's own stages, its boss's and miniboss's rooms with it: they share its keys and its map. */
export const isDungeon = (stage: string): boolean => /^D_MN\d\d/.test(stage);

/** What a room of a place mapped room by room is called; undefined for one with no map. */
export const roomLabel = (
    names: NonNullable<Place['roomNames']>,
    room: number,
): string | undefined => (names === 'numbered' ? `Room ${room}` : names[room]);

/** The place a stage's room is in; undefined for a stage no place has (the disc's test stages). */
export const findPlace = (stage: string, room: number): Place | undefined =>
    PLACES.find(p => p.stage === stage && (!p.rooms || p.rooms.includes(room)));

/** The place an exit leads to: one with no room of its own (-1) goes by its stage, where that is one
 * place; undefined where the disc doesn't say. */
export function findExitPlace(stage: string, room: number): Place | undefined {
    const known = findPlace(stage, room);
    if (known) return known;
    const all = PLACES.filter(p => p.stage === stage);
    return all.length === 1 ? all[0] : undefined;
}

export function getPlace(stage: string, room: number): Place {
    const place = findPlace(stage, room);
    guardNotNull(place, `stage "${stage}" room ${room} is in no place`);
    return place;
}

