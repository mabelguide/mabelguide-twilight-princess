/*! Derived from zeldaret/tp (CC0-1.0): the switch a Poe raises as Link takes its soul (d_a_e_hp.cpp, d_a_e_po.cpp) */
import type { CollectibleEntry, Condition } from '@mabelguide/sdk';
import { switchOn } from '../save-flags.js';
import { DUNGEON } from '../story/step.js';
import { sideEntry, type SideRow } from './row.js';

/*
 * The 60 Poes. The save counts the souls and says not whose; but each Poe raises a switch of its place
 * as its soul is taken, so that it stays away. On 85 of 87 real saves the switches raised are as many as the souls; the other
 * two, made to practise tricks, hold one soul more.
 */

export interface Poe extends SideRow {
    readonly name: string;
    /** the save table of its place, and the switch it raises */
    readonly at: readonly [table: number, no: number];
}

export const poePinId = (table: number, no: number): string => `poe_${table}_${no}`;

const FIELD = 'Hyrule Field';
const LAKE = 'Lake Hylia';
const CAVERN = 'Lake Hylia Cavern';
const DESERT = 'Gerudo Desert';
const DESERT_TABLE = 10;
const GROUNDS = "Arbiter's Grounds";
const SNOW = 'Snowpeak';
const RUINS = 'Snowpeak Ruins';
const TIME = 'Temple of Time';
const CITY = 'City in the Sky';
const ORDEALS = 'Cave of Ordeals';
/* what opens the way down the Cave of Ordeals: a wall round floor 11's exit that only the rail goes over, ice on
 * 21, a gate on 31 that opens as two statues leave their switches, and a taller wall on 41, with a target inside */
const TO_FLOOR_17 = ['spinner'];
const TO_FLOOR_33 = [...TO_FLOOR_17, 'ball-and-chain', 'dominion-rod'];
const TO_FLOOR_44 = [...TO_FLOOR_33, 'double-clawshots'];
/* only where the disc marks the Poe so (d_a_e_hp.cpp): it is out from seven in the evening to six */
const NIGHT = ['Night'];
const BOMBS = ['Bombs'];
const NIGHT_AND_BOMBS = [...NIGHT, ...BOMBS];

/** Place by place, in the order the story first comes to them once Link can turn wolf at will. */
export const POES: readonly Poe[] = [
    { at: [9, 0x1f], name: 'Jovani’s own', in: "Jovani's House", where: 'In the cats’ corner a wolf can dig beside the wall. This soul, above the gold, is what starts the hunt.' },
    { at: [2, 0x5d], name: 'In the fog', in: 'Faron Woods', where: 'Past the swamp’s fog is a ring of ground with a hollow stump. Midna can jump a wolf over to it.' },
    { at: [6, 0x39], name: 'By the ledge over the pond', in: FIELD, where: 'Out in the open by the shallows, on the part of the field next to Faron Woods.', also: NIGHT },
    { at: [6, 0x3a], name: 'By a tree at the gorge', in: FIELD, where: 'A tree stands on the rise beside the gorge’s bridge. Look there.', also: NIGHT },
    { at: [25, 0x60], name: 'In the gorge’s cavern', in: 'Kakariko Gorge Cavern', where: 'The dark cave south of the gorge’s bridge: the end room of the branch away from the heart chest. Day or night.', needs: ['lantern'], also: BOMBS },
    { at: [3, 0x5e], name: 'Over the burnt storehouse', in: 'Kakariko Village', where: 'The blown-up storehouse, reached from the bomb shop’s upper door.', also: NIGHT },
    { at: [3, 0x5f], name: 'By the lookout', in: 'Kakariko Village', where: 'The hut up the hill from the burnt storehouse.', also: NIGHT },
    { at: [3, 0x57], name: 'Behind a gravestone', in: 'Kakariko Graveyard', where: 'One grave in the south corner hides it. Shove the stone as a wolf.', also: NIGHT },
    { at: [3, 0x58], name: 'Loose in the graveyard', in: 'Kakariko Graveyard', where: 'Wandering about the middle of the graves.', also: NIGHT },
    { at: [3, 0x59], name: 'Ledge over the trail', in: 'Death Mountain Trail', where: 'South along the ledge a Goron can throw you to, up beside the trail.', also: ['Night', 'Goron Mines done'] },
    { at: [6, 0x3b], name: 'Behind the boulders by the bridge', in: FIELD, where: 'Clawshot targets hidden behind cliff boulders lead to it, north of Hylia’s Great Bridge. Bomb arrows clear the way.', needs: ['bow', 'clawshot'], also: NIGHT_AND_BOMBS },
    { at: [6, 0x33], name: 'On the stone bridge', in: FIELD, where: 'Halfway over the bridge in the field behind Castle Town.', also: NIGHT },
    { at: [27, 0x0a], name: 'Under the ring of grass, one', in: 'Grotto 1', under: FIELD, where: 'North of Castle Town, dig inside the ring of tall grass by two trees. Two Poes wait below, among plants to clear.' },
    { at: [27, 0x0b], name: 'Under the ring of grass, two', in: 'Grotto 1', under: FIELD, where: 'The second Poe in the hole under the grass ring, north of Castle Town.' },
    { at: [6, 0x49], name: 'In the round ruins', in: 'Outside Castle Town, west', where: 'The old open-air theatre on the field’s south side.', also: NIGHT },
    { at: [6, 0x30], name: 'By the stairs south of town', in: 'Outside Castle Town, south', where: 'Outside the south gate, down the steps on the stone terrace.', also: NIGHT },
    { at: [6, 0x47], name: 'On the wooden bridge', in: 'Outside Castle Town, east', where: 'The wooden bridge outside the gate that faces Kakariko.', also: NIGHT },
    { at: [4, 0x4c], name: 'At the foot of the tower', in: LAKE, where: 'South side of the lake, up at the base of the tall lookout.', also: NIGHT },
    { at: [4, 0x46], name: 'South shore', in: LAKE, where: 'The grassy ledges at the lake’s south end, near the middle.', also: NIGHT },
    { at: [4, 0x4b], name: 'On the little island', in: LAKE, where: 'The little island across from the fowl game. Swim over, or fly there with a Cucco.', also: NIGHT },
    { at: [4, 0x4d], name: 'Under Falbi’s ledge', in: LAKE, where: 'A ledge in the cliff sits just below Falbi’s jump. Double back to it as soon as your Cucco is airborne.', also: ['Night', '20 rupees'] },
    { at: [4, 0x47], name: 'On the prize tower', in: LAKE, where: 'A low platform of the tower you can glide to from Falbi’s. Mind the edge in the fight.', also: ['Night', '20 rupees'] },
    { at: [26, 0x5d], name: 'Early in the long cave', in: CAVERN, where: 'First of three in the dark cave south of the lake’s howling stone: an early room with a hanging lantern.', needs: ['lantern'], also: BOMBS },
    { at: [26, 0x5e], name: 'Halfway through the long cave', in: CAVERN, where: 'Second of the cave’s three: farther in, where another lantern hangs.', needs: ['lantern'], also: BOMBS },
    { at: [26, 0x5f], name: 'End of the long cave', in: CAVERN, where: 'Third of the cave’s three, in the end room with the heart chest.', needs: ['lantern'], also: BOMBS },
    { at: [4, 0x48], name: 'Where the river parts', in: "Upper Zora's River", where: 'South end of the grass where the river forks.', also: NIGHT },
    { at: [4, 0x4a], name: 'Beside the falls', in: "Zora's Domain", where: 'Beside the waterfall, climb the slope from the bank as far as it goes.', also: NIGHT },
    { at: [4, 0x49], name: 'High path over the pool', in: "Zora's Domain", where: 'Midna can jump a wolf up the cliffs by the pool. Check the gap in the high path.', also: NIGHT },
    { at: [7, 0x10], name: 'Under the boulder', in: 'Lost Woods', where: 'Bomb the lone boulder in the Skull Kid’s first battleground.', also: BOMBS },
    { at: [7, 0x11], name: 'Behind the waterfall', in: 'Lost Woods', where: 'Behind the woods’ waterfall, roots lead up to a spot above the hollow stump.', also: NIGHT },
    { at: [7, 0x0f], name: 'Where the sword stood', in: 'Sacred Grove', where: 'Near the stone that held the sword, once you are done at Snowpeak.', also: ['Night', 'Snowpeak Ruins done'] },
    { at: [7, 0x1e], name: 'In the wall of the old hall', in: 'Sacred Grove, the old temple', where: 'Of the two owl statues by the stairs, move the one with no passage behind it.', needs: ['dominion-rod'] },
    { at: [DESERT_TABLE, 0x5c], name: 'Rock by the landing', in: DESERT, where: 'The big flat rock south of where the cannon lands you.', also: NIGHT },
    { at: [DESERT_TABLE, 0x33], name: 'Path beside the camp road', in: DESERT, where: 'North desert: follow the sandy gully that misses the camp to its dead end. Raiders wait there.', also: NIGHT },
    { at: [DESERT_TABLE, 0x5b], name: 'By the three skulls', in: DESERT, where: 'A ring of three skulls on a far bluff. Clawshot up to it by the plant or tree.', needs: ['clawshot'], also: NIGHT },
    { at: [27, 0x0f], name: 'Under the three skulls, one', in: 'Grotto 3', under: DESERT, where: 'Two are under the bluff’s three skulls. Dig in the middle of them.', needs: ['clawshot'] },
    { at: [27, 0x10], name: 'Under the three skulls, two', in: 'Grotto 3', under: DESERT, where: 'The second one in the hole below the three skulls.', needs: ['clawshot'] },
    { at: [DESERT_TABLE, 0x5d], name: 'On the high mesa', in: DESERT, where: 'Warp to the mesa you took the bridge piece from, near the Cave of Ordeals’ entrance.', also: ['Night', 'The bridge put back'] },
    { at: [DESERT_TABLE, 0x78], name: 'Where the chief fought', in: 'Bulblin Camp', where: 'Return after the fire to the ground where the camp’s chief swung his axe at you.', also: NIGHT },
    { at: [DESERT_TABLE, 0x5a], name: 'By the prison steps', in: 'Bulblin Camp', where: 'A side passage off the landing on the stairs to Arbiter’s Grounds.', also: NIGHT },
    { at: [DUNGEON.arbiters, 0x1e], name: 'First flame', in: GROUNDS, where: 'The one that stays behind in the great torch hall. Hit it while it glows.' },
    { at: [DUNGEON.arbiters, 0x1f], name: 'Second flame', in: GROUNDS, where: 'Track the scent out of the hall, past a buried chain by a wall and a pillar to turn. The Poe is on the hall’s own floor.' },
    { at: [DUNGEON.arbiters, 0x20], name: 'Third flame', in: GROUNDS, where: 'A sliding wall beyond the sandy room of the dead covers it. The chain that moves it is buried where the scent stops.' },
    { at: [DUNGEON.arbiters, 0x21], name: 'Fourth flame', in: GROUNDS, where: 'It splits into four around you. Only the real one stays bright.' },
    { at: [8, 0x7c], name: 'Lone tree on the lower slope', in: SNOW, where: 'Low on the mountain, by a tree all on its own along the fish’s trail. Day or night.', needs: ['coral-earring'] },
    { at: [8, 0x7d], name: 'By the great rock', in: SNOW, where: 'Just downhill of the lone tree, next to a huge rock. Day or night.', needs: ['coral-earring'] },
    { at: [8, 0x7b], name: 'Tree farther up', in: SNOW, where: 'Higher up the fish’s trail, at a tree short of the cave.', needs: ['coral-earring'], also: NIGHT },
    { at: [8, 0x7e], name: 'Top of the snow hill', in: SNOW, where: 'The top of the winding hill beside the ruins’ door. Watch the drop.', needs: ['coral-earring'] },
    { at: [8, 0x7f], name: 'Behind ice in the summit cave', in: SNOW, where: 'In the cave near the summit, one block of ice on the wall hides it. Break through.', needs: ['ball-and-chain'] },
    { at: [DUNGEON.snowpeak, 0x72], name: 'In the entrance hall', in: RUINS, where: 'Hovering above the ice in the middle of the first room.' },
    { at: [DUNGEON.snowpeak, 0x15], name: 'Inside a suit of armour', in: RUINS, where: 'The middle suit in a row of armour in the first room. Two Ball and Chain hits open it.', needs: ['ball-and-chain'] },
    { at: [DUNGEON.snowpeak, 0x7f], name: 'Behind the ice upstairs', in: RUINS, where: 'Upstairs, above the kitchen: shatter the ice on the wall.', needs: ['ball-and-chain'] },
    { at: [DUNGEON.time, 0x19], name: 'Behind the gate on the third floor', in: TIME, where: 'Third floor’s round room, behind the gate. The great statue can break it, or a small one on the switch opens it.', needs: ['dominion-rod'] },
    { at: [DUNGEON.time, 0x18], name: 'Ledge over the scales', in: TIME, where: 'A high ledge over the great scales. Its wall rail is reached from the ceiling target, which you hook once one side is weighed down.', needs: ['dominion-rod', 'clawshot', 'spinner'] },
    { at: [3, 0x40], name: 'On a balcony', in: 'Hidden Village', where: 'With the raiders gone, check a house balcony in the north corner.', also: NIGHT },
    { at: [DUNGEON.city, 0x54], name: 'Island among the flying plants', in: CITY, where: 'A small island off the route in the hall of carrying plants.', needs: ['double-clawshots'] },
    { at: [DUNGEON.city, 0x55], name: 'Outside over the main hall', in: CITY, where: 'High over the central round hall: go by the ivy and, as a wolf, the ropes. Its ledge has a chest too.', needs: ['double-clawshots'] },
    { at: [25, 0x45], name: 'Seventeenth floor', in: ORDEALS, where: 'Clear out the floor’s guards, then change to wolf.', needs: TO_FLOOR_17 },
    { at: [25, 0x46], name: 'Thirty-third floor', in: ORDEALS, where: 'It mingles with the dead below. Bomb arrows from the ledge help thin them.', needs: TO_FLOOR_33, also: ['The Dominion Rod’s power back'] },
    { at: [25, 0x47], name: 'Forty-fourth floor', in: ORDEALS, where: 'Floor 44 of the cave, guarded by armoured lizards. Only a wolf can take the soul.', needs: TO_FLOOR_44, also: ['The Dominion Rod’s power back'] },
];

export const poeGot = ({ at: [table, no] }: Poe): Condition => switchOn(table, no);

/* each is fought as a wolf: it can't be seen any other way */
export const poeEntries = (): Array<CollectibleEntry & { collectedBy: Condition }> =>
    POES.map(p => {
        const id = poePinId(p.at[0], p.at[1]);
        return {
            id,
            name: p.name,
            icon: 'poe-soul',
            collectedBy: poeGot(p),
            ...sideEntry({ ...p, needs: ['shadow-crystal', ...(p.needs ?? [])] }, id),
        };
    });
