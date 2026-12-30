import { SAVE, STAGE_BITS, STAGE_BITS_BYTES } from './save-block.js';
import { START_STAGE } from './sample.js';
import { LINK_PROCESS } from './state.js';

/* A made-up game, and the bytes of it that are the same on every build: the save, the stage's own
 * copy and the stage asked for. Each fake (dusklight/, gamecube/) puts them where its build does. */

export interface FakePlay {
    stage: string;
    layer: number;
    stayRoom: number;
    saveTable: number;
    link: { name: number; x: number; y: number; z: number; angleY: number; room: number } | null;
    life: number;
    maxLife: number;
    rupees: number;
    /** [table, chest number] written in the save, and numbers in the stage's own copy */
    saved: Array<[number, number]>;
    current: number[];
    /** anything else of the save, and of the stage's own copy */
    fillSave?: (save: DataView) => void;
    fillStage?: (stage: DataView) => void;
}

/** Room 4 of a stage, facing +x, 2¾ of 3 hearts and 12 rupees. */
export const PLAY: FakePlay = {
    stage: 'D_MN05',
    layer: -1,
    stayRoom: 4,
    saveTable: 16,
    link: { name: LINK_PROCESS, x: 100, y: 20, z: -300, angleY: 0x4000, room: 4 },
    life: 11,
    maxLife: 17,
    rupees: 12,
    saved: [],
    current: [],
};

export const putText = (view: DataView, at: number, s: string): void =>
    [...s].forEach((c, k) => view.setUint8(at + k, c.charCodeAt(0)));

function putChest(view: DataView, at: number, no: number): void {
    const word = at + STAGE_BITS.tbox + (no >> 5) * 4;
    view.setUint32(word, (view.getUint32(word) | (1 << (no & 31))) >>> 0);
}

const SLOTS = 24;
const NOTHING_CARRIED = 0xff;

export function putSave(save: DataView, play: FakePlay): void {
    save.setUint16(SAVE.maxLife, play.maxLife);
    save.setUint16(SAVE.life, play.life);
    save.setUint16(SAVE.rupee, play.rupees);
    for (const [table, no] of play.saved) putChest(save, SAVE.stageBits + table * STAGE_BITS_BYTES, no);
    for (let slot = 0; slot < SLOTS; slot++) save.setUint8(SAVE.slots + slot, NOTHING_CARRIED);
    play.fillSave?.(save);
}

export function putStageBits(stage: DataView, play: FakePlay): void {
    for (const no of play.current) putChest(stage, 0, no);
    play.fillStage?.(stage);
}

export function putStartStage(start: DataView, play: FakePlay): void {
    putText(start, START_STAGE.name, play.stage);
    start.setInt8(START_STAGE.layer, play.layer);
}
