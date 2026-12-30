/*! Derived from zeldaret/tp (CC0-1.0): where a stage's files are on the disc and in its archives (dStage_roomInit, d_stage.cpp; getRoomDzs, d_map_path_dmap.cpp) */
import { guard, isCoreInput, type AssetList, type AssetOutput, type InputFile } from '@mabelguide/sdk';
import type { AssetExtractor } from '@mabelguide/sdk/plugin';
import { findBuildId, openGcDisc, type GcDisc } from '../../gamecube/disc.js';
import { getArchiveFile, readArchive } from '../../gamecube/rarc.js';
import { ICON_ARCHIVES } from '../icons.js';
import { PLACES, type Place } from '../places.js';
import { parseActors, parseExits, parseFloorSpan, parseStage, type PlacedActor, type StageSettings } from './chunks.js';
import { parseCollision, parseSurfaces } from './kcl.js';
import { buildIcons } from './icons.js';
import { cutGround, placeMap, type RoomData } from './maps.js';
import { parseOwnMap } from './own-map.js';
import { withGoals } from './goal-pins.js';
import { distinct, roomPins, stageDoor } from './pins.js';
import { sidePins } from './side-pins.js';

/*
 * The maps, built in the core's sandbox from the player's own disc: Dusklight plays from the same
 * image. Nothing here is committed (data-licensing.md).
 */

/** The disc the maps were checked on: the US one, its first revision. */
export const DISC_BUILD = 'GZ2E01.00';
const DISC_EXTENSIONS = /\.(iso|gcm)$/i;
const MAP = 'map.';
const ICONS = 'icons';
const STAGES = 'res/Stage/';
/* every field's rooms as the map screen draws them; a dungeon's are in its own stage's archive */
const FIELD_MAPS = 'res/FieldMap/Field0.arc';
const ROOM_ARCHIVE = /^R(\d\d)_00\.arc$/;
/* the stages of a scene only watched: no room Link walks in */
const WHY_NONE = 'no ground on the disc, so no map';

function discBuildOf(file: InputFile): string | undefined {
    if (isCoreInput(file.name) || !DISC_EXTENSIONS.test(file.name)) return undefined;
    return findBuildId(file);
}

/** The rooms a place has on the disc, by number. */
function placeRooms(disc: GcDisc, place: Place): Array<{ room: number; path: string }> {
    const folder = `${STAGES}${place.stage}/`;
    return [...disc.files.keys()]
        .filter(path => path.startsWith(folder))
        .flatMap(path => {
            const digits = ROOM_ARCHIVE.exec(path.slice(folder.length))?.[1];
            return digits === undefined ? [] : [{ room: Number(digits), path }];
        })
        .filter(({ room }) => !place.rooms || place.rooms.includes(room))
        .sort((a, b) => a.room - b.room);
}

interface StageFiles {
    readonly settings: StageSettings;
    readonly doors: ReturnType<typeof stageDoor>[];
    span(room: number): RoomData['span'];
    /** the room's file with the game's own map of it */
    ownMap(room: number): Uint8Array;
}

function readStage(disc: GcDisc, place: Place): StageFiles {
    const files = readArchive(disc.read(`${STAGES}${place.stage}/STG_00.arc`));
    const stage = getArchiveFile(files, 'dzs/stage.dzs');
    return {
        settings: parseStage(stage),
        doors: parseActors(stage, ['DOOR']).map(a => stageDoor(a, place)),
        span: room => {
            const own = files.get(`dzs/room${room}.dzs`);
            return own && parseFloorSpan(own);
        },
        ownMap: room =>
            files.get(`dzs/room${room}.dzs`) ??
            getArchiveFile(
                readArchive(disc.read(FIELD_MAPS)),
                `${place.stage.toLowerCase()}/room${room}.dzs`,
            ),
    };
}

interface ReadRoom extends RoomData {
    /** all that stands in it, on every story layer */
    readonly actors: readonly PlacedActor[];
}

function readRoom(disc: GcDisc, place: Place, stage: StageFiles, room: number, path: string): ReadRoom {
    const files = readArchive(disc.read(path));
    const chunks = getArchiveFile(files, 'dzr/room.dzr');
    /* a room only looked at has no collision */
    const kcl = files.get('kcl/room.kcl');
    const tris = kcl ? parseCollision(kcl, parseSurfaces(getArchiveFile(files, 'plc/room.plc'))) : [];
    const span = stage.span(room);
    const actors = parseActors(chunks, ['TRES', 'SCOB', 'DOOR', 'ACTR']);
    const isCut = place.cutRooms?.includes(room) === true;
    return {
        room,
        actors,
        tris: isCut ? cutGround(tris, parseOwnMap(stage.ownMap(room))) : tris,
        pins: [
            ...roomPins(actors, tris, {
                place,
                room,
                saveTable: stage.settings.saveTable,
                exits: parseExits(chunks),
            }),
            ...distinct(sidePins(actors, { place, room, saveTable: stage.settings.saveTable })),
            ...stage.doors.filter(d => d.rooms.includes(room)).map(d => d.pin),
        ],
        ...(span ? { span } : {}),
    };
}

/** A place's map from the disc; undefined where the disc has no ground for it. */
export function buildPlace(disc: GcDisc, place: Place) {
    const stage = readStage(disc, place);
    const rooms = placeRooms(disc, place).map(r => readRoom(disc, place, stage, r.room, r.path));
    return placeMap(place, withGoals(place, rooms), stage.settings);
}

export function twilightPrincessExtractor(): AssetExtractor {
    let opened: { file: InputFile; disc: GcDisc } | undefined;
    const open = (inputs: readonly InputFile[]): GcDisc | undefined => {
        const file = inputs.find(f => discBuildOf(f) === DISC_BUILD);
        if (!file) return undefined;
        if (opened?.file !== file) opened = { file, disc: openGcDisc(file) };
        return opened.disc;
    };
    return {
        listAssets: (inputs): AssetList => {
            const disc = open(inputs);
            if (!disc) {
                const other = inputs.map(discBuildOf).find(id => id?.startsWith('GZ2'));
                return {
                    assets: [],
                    notes: [
                        other
                            ? `this disc of Twilight Princess is ${other}; the maps are made from the US GameCube disc, ${DISC_BUILD}`
                            : 'no GameCube disc image of Twilight Princess (.iso) here',
                    ],
                };
            }
            const hasIcons = ICON_ARCHIVES.every(a => disc.files.has(a));
            const [has, lacks] = [true, false].map(want =>
                PLACES.filter(p => placeRooms(disc, p).length > 0 === want),
            );
            return {
                assets: [
                    ...(hasIcons ? [{ id: ICONS, label: 'Item pictures' }] : []),
                    ...(has ?? []).map(p => ({
                        id: `${MAP}${p.id}`,
                        label: `Map: ${p.name}`,
                        locations: [p.id],
                    })),
                ],
                notes: [
                    ...(hasIcons ? [] : ['Item pictures: not on the disc']),
                    ...(lacks ?? []).map(p => `${p.name}: ${WHY_NONE}`),
                ],
            };
        },
        buildAsset: (id, inputs): AssetOutput[] => {
            const disc = open(inputs);
            guard(disc, `${id}: the US disc of Twilight Princess is not in these files`);
            if (id === ICONS) return buildIcons(disc);
            const place = PLACES.find(p => `${MAP}${p.id}` === id);
            guard(place, `nothing to build is called ${id}`);
            const built = buildPlace(disc, place);
            guard(built, `${place.name}: ${WHY_NONE}`);
            return [
                ...built.floorplans.map(f => ({ kind: 'floorplan' as const, ...f })),
                { kind: 'location', id: place.id, location: built.location },
            ];
        },
    };
}
