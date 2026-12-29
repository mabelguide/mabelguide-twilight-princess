/*! Derived from zeldaret/tp (CC0-1.0): which insect each object is, and the bit that makes it the female (d_a_obj_ari.cpp and the eleven beside it) */
import type { SideRow } from './row.js';

/*
 * Where the 24 Golden Bugs are. Each is a thing of its own on the disc, male and female told apart by
 * a bit, so its spot is found there; what is said here is how to get to it.
 */

export interface BugSpot extends SideRow {
    /** what the disc calls the kind */
    readonly thing: string;
}

const FIELD = 'Hyrule Field';
const PULL = ['gale-boomerang'];
const HOOK = ['clawshot'];

/** By the row's id: the kind, then male or female. */
export const BUG_SPOTS: Readonly<Record<string, BugSpot>> = {
    'ant-male': { thing: 'I_Ari', in: 'Kakariko Graveyard', where: 'On the bark of the tree at the back of the graveyard.' },
    'ant-female': { thing: 'I_Ari', in: 'Abandoned House', where: 'Search the floor of the vacant house facing the inn.' },
    'dayfly-male': { thing: 'I_Kag', in: 'Gerudo Desert', where: 'Far out in the south of the desert, about halfway over and with nothing near it. Listen for its chime.', needs: PULL },
    'dayfly-female': { thing: 'I_Kag', in: 'Gerudo Desert', where: 'In the desert’s south, on the wall of one of the trenches at the statue ruin’s north side.', needs: PULL },
    'beetle-male': { thing: 'kab_o', in: FIELD, where: 'In the field by Faron Woods, on a tree trunk, on the pond’s south side.' },
    'beetle-female': { thing: 'kab_o', in: FIELD, where: 'In the field by Faron Woods, on a tree up on a ledge you can’t climb. Bring it down.', needs: PULL },
    'mantis-male': { thing: 'I_Kam', in: FIELD, where: 'Where Hylia’s Great Bridge ends in the north, in and about the arch.', needs: PULL },
    'mantis-female': { thing: 'I_Kam', in: FIELD, where: 'On the road south of Hylia’s Great Bridge, high on the rock wall where something hangs over the road.', needs: PULL },
    'stag-beetle-male': { thing: 'I_Kuw', in: FIELD, where: 'North of Castle Town, on the lone tree the crows keep watch over.', needs: PULL },
    'stag-beetle-female': { thing: 'I_Kuw', in: FIELD, where: 'North of Castle Town, on the path that climbs among the rocks, up on a wall of stone.', needs: PULL },
    'pill-bug-male': { thing: 'I_Dan', in: FIELD, where: 'South of the gorge’s bridge, in the grass at the cliff end of the fence.' },
    'pill-bug-female': { thing: 'I_Dan', in: FIELD, where: 'Among the flowers by a clump of three trees along the fence, on the village side of Kakariko Gorge.' },
    'butterfly-male': { thing: 'I_Cho', in: 'Outside Castle Town, west', where: 'Over the patch of flowers beside the path that goes south from the town’s gate.' },
    'butterfly-female': { thing: 'I_Cho', in: 'Outside Castle Town, west', where: 'Up on a ledge of the cliff that faces the town.', needs: HOOK },
    'ladybug-male': { thing: 'I_Ten', in: 'Outside Castle Town, south', where: 'On the tall stone tower with crows round its top.', needs: PULL },
    'ladybug-female': { thing: 'I_Ten', in: 'Outside Castle Town, south', where: 'One of the few trees by the gate stairs has it. Walking up scares it off.', needs: PULL },
    'snail-male': { thing: 'I_Kat', in: 'Sacred Grove', where: 'On the wall below the broken stairs, down past the block you push off the ledge.', needs: PULL },
    'snail-female': { thing: 'I_Kat', in: 'Sacred Grove, the old temple', where: 'In the hall behind the temple’s door, low down beside the stairs. No other bug has to wait as long.', needs: PULL, also: ['Snowpeak Ruins done'] },
    'phasmid-male': { thing: 'I_Nan', in: FIELD, where: 'On the pillar where the Bridge of Eldin starts, on the south side.', needs: PULL },
    'phasmid-female': { thing: 'I_Nan', in: FIELD, where: 'On the Bridge of Eldin’s north side, high on the cliff beside it.', needs: PULL },
    'grasshopper-male': { thing: 'I_Bat', in: FIELD, where: 'It hops about the ground a little north of the road into Kakariko, and it is quick.', needs: PULL },
    'grasshopper-female': { thing: 'I_Bat', in: FIELD, where: 'The far north corner of the field above Kakariko. Night helps you spot it.', needs: PULL },
    'dragonfly-male': { thing: 'I_Tom', in: "Zora's Domain", where: 'At the foot of the falls, up the slope from the bank, over tall grass by some boxes.' },
    'dragonfly-female': { thing: 'I_Tom', in: "Upper Zora's River", where: 'Over the water by the landing of the hut that rents boats.', needs: PULL },
};
export const FEMALE = 0x10;
export const bugPinId = (row: string): string => `bug_${row}`;
