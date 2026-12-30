/*! Derived from zeldaret/tp (CC0-1.0): the bit the game keeps for each Piece of Heart (d_a_demo_item.cpp, d_a_tbox.cpp, d_a_obj_life_container.cpp) */
import type { CollectibleEntry, Condition } from '@mabelguide/sdk';
import { eventSet } from '../save-flags.js';
import type { Placed } from '../story/step.js';
import { DUNGEON } from '../story/step.js';
import { chapterReached } from '../story/walkthrough.js';
import { sideEntry, type SideRow } from './row.js';

/*
 * The 45 Pieces of Heart. The game keeps a bit for each, for the fortune teller who says where one is
 * left: six bytes among the story's flags. So a piece is ticked by the piece, whether it was in a chest,
 * lay on a rock or was a prize.
 */

type HeartSpot =
    | { readonly chest: readonly [table: number, no: number] }
    /** one that lies there, by its number in its table */
    | { readonly loose: readonly [table: number, no: number] }
    /** who gives it, or what it is in */
    | { readonly from: Placed; readonly label: string };

export interface Heart extends SideRow {
    readonly id: string;
    readonly name: string;
    /** its byte of the six, and its bit */
    readonly bit: readonly [byte: number, bit: number];
    readonly at: HeartSpot;
    /** the chapter it can first be won in, or the moment, where its place is seen before */
    readonly opens?: string | Condition;
}

const FIRST_BYTE = 0xf0;
export const heartGot = ({ bit: [byte, bit] }: Heart): Condition => eventSet(((FIRST_BYTE - byte) << 8) | (1 << bit));

export const isHeartOpen = ({ opens }: Heart): Condition | undefined =>
    typeof opens === 'string' ? chapterReached(opens) : opens;

export const heartPinId = ({ id, at }: Heart): string =>
    'chest' in at ? `chest_${at.chest[0]}_${at.chest[1]}` : `heart_${id}`;

const FIELD = 'Hyrule Field';
const FIELD_TABLE = 6;
const LAKE = 'Lake Hylia';
const KAKARIKO = 'Kakariko Village';
const MINES = 'Goron Mines';
const RUINS = 'Snowpeak Ruins';
const TIME = 'Temple of Time';
const CITY = 'City in the Sky';
const PALACE = 'Palace of Twilight';
const FULL_ROD = 'The Dominion Rod’s power back';

/** Place by place, in the order the story first comes to them. */
export const HEARTS: readonly Heart[] = [
    {
        id: 'goats', name: 'Fado’s goats', bit: [4, 3], in: 'Ordon Ranch', opens: 'gorons',
        where: 'Fado’s herding job, once your horse is home: every goat penned within three minutes.',
        also: ['Your horse, back from the raiders'],
        at: { from: { thing: 'Aru', room: 0, layer: '2' }, label: 'Fado' },
    },
    {
        id: 'swamp-cave', name: 'Two torches in a cave', bit: [0, 5], in: 'Faron Woods',
        where: 'A little cave off the big clearing, by the locked gate. Light its two torches for a chest.',
        needs: ['lantern'],
        at: { chest: [2, 26] },
    },
    {
        id: 'faron-statue', name: 'Owl statue by Coro’s house', bit: [4, 5], in: 'Faron Woods',
        where: 'An owl statue behind a boulder near Coro’s, moved into the hollow, gives a wolf the height for Midna’s jumps to the chest.',
        needs: ['dominion-rod', 'shadow-crystal'], also: [FULL_ROD, 'Bombs, or the Ball and Chain'],
        at: { chest: [2, 30] },
    },
    {
        id: 'forest-stairs', name: 'Behind the plant that eats bombs', bit: [1, 7], in: 'Forest Temple',
        where: 'In the stair room, a bomb from above clears the big plant off the chest’s nook.',
        also: ['A bomb, or one of the temple’s bomb insects'],
        at: { chest: [DUNGEON.forest, 31] },
    },
    {
        id: 'forest-torches', name: 'Under the stairs with four torches', bit: [1, 6], in: 'Forest Temple',
        where: 'Where worms fling up floor tiles, gust out all four torches to bring the stairs down to the chest.',
        needs: ['gale-boomerang'],
        at: { chest: [DUNGEON.forest, 19] },
    },
    {
        id: 'field-tree', name: 'Up a tree by the bridge', bit: [0, 2], in: FIELD,
        where: 'Boomerang it out of the single tree south of the stone bridge, in the field by Faron Woods.',
        needs: ['gale-boomerang'],
        at: { loose: [FIELD_TABLE, 1] },
    },
    {
        id: 'gorge-rock', name: 'On top of a rock at the gorge', bit: [4, 2], in: FIELD,
        where: 'Your boomerang can bring it down from the gorge’s tallest rock pillar.',
        needs: ['gale-boomerang'],
        at: { loose: [FIELD_TABLE, 2] },
    },
    {
        id: 'gorge-cavern', name: 'Dead end in the gorge’s cavern', bit: [4, 7], in: 'Kakariko Gorge Cavern',
        where: 'Bomb open the cave south of the gorge’s bridge. At the spider’s dead end, set both torches burning.',
        needs: ['lantern'], also: ['Bombs'],
        at: { chest: [25, 62] },
    },
    {
        id: 'gorge-abyss', name: 'Rock out over the gorge', bit: [0, 7], in: FIELD,
        where: 'Use both Clawshots to get from the rock in the gorge, by way of the cliff, to the top of a small vine-covered rock.',
        needs: ['double-clawshots'],
        at: { chest: [FIELD_TABLE, 5] },
    },
    {
        id: 'cliff-chest', name: 'Along the cliff north of Kakariko', bit: [5, 4], in: FIELD,
        where: 'A cliff chest north of Kakariko. Rocks beside the road hide the way up, and near the top a boulder over the vines calls for a bomb arrow.',
        needs: ['bow'], also: ['Bombs'],
        at: { chest: [FIELD_TABLE, 2] },
    },
    {
        id: 'magnet-cave', name: 'Magnet cave by the Bridge of Eldin', bit: [5, 1], in: 'Goron Stockcave',
        where: 'The Iron Boots’ magnetism is the trick in a cave just north of Eldin’s bridge: catch its walls in mid-jump and keep an eye below for the chest. The Clawshot gets you to its mouth.',
        needs: ['clawshot', 'iron-boots'], also: ['Bombs'],
        at: { chest: [26, 62] },
    },
    {
        id: 'eldin-statue', name: 'Tower on the Bridge of Eldin', bit: [3, 6], in: FIELD,
        where: 'A ladder on the restored Bridge of Eldin needs a stepping stone: the owl statue from the north end, dropped into the gap beside it.',
        needs: ['dominion-rod'], also: [FULL_ROD, 'The bridge put back'],
        at: { chest: [FIELD_TABLE, 3] },
    },
    {
        id: 'rail-grotto', name: 'Hole at the end of a rail', bit: [1, 1], in: 'Grotto 2', under: FIELD,
        where: 'Skeleton knights guard this chest underground. Their hole is on a northern ledge past Eldin’s bridge and the small wooden one, which only the Spinner’s wall rail reaches.',
        needs: ['spinner', 'shadow-crystal'],
        at: { chest: [27, 2] },
    },
    {
        id: 'hylia-rail', name: 'Rails over the road to the lake', bit: [1, 0], in: FIELD,
        where: 'Behind boulders off the road north of Hylia’s Great Bridge, the Spinner can hop between wall rails up to a chest.',
        needs: ['spinner'], also: ['Bombs'],
        at: { chest: [FIELD_TABLE, 8] },
    },
    {
        id: 'ice-cavern', name: 'End of the ice puzzle', bit: [5, 2], in: 'Ice Cavern',
        where: 'Three sliding-block rooms hide it, in a cave among the rocks north of Castle Town. Bring bombs and the Ball and Chain to get in.',
        needs: ['ball-and-chain'], also: ['Bombs'],
        at: { chest: [25, 0] },
    },
    {
        id: 'talo-archery', name: 'Talo’s archery', bit: [1, 3], in: KAKARIKO, opens: 'lanayru-tears',
        where: 'Play Talo’s target game at the lookout, once the mountain is calm. For a lift up, find the Goron at the village’s north end. The last mark is a far pole.',
        needs: ['bow'],
        at: { from: { thing: 'Taro', room: 0, layer: '2', isFirst: true }, label: 'Talo' },
    },
    {
        id: 'spring-chest', name: 'Bottom of the pool by the spring', bit: [1, 4], in: KAKARIKO,
        where: 'Behind the boulder by Kakariko’s spring is a pool with a chest on its bed. Wear the Iron Boots.',
        needs: ['iron-boots'], also: ['Bombs'],
        at: { chest: [3, 21] },
    },
    {
        id: 'spring-cliff', name: 'Under rocks over the spring', bit: [4, 1], in: KAKARIKO,
        where: 'Above the village spring, a bomb arrow uncovers it and the boomerang fetches it.',
        needs: ['bow', 'gale-boomerang'], also: ['Bombs'],
        at: { loose: [3, 12] },
    },
    {
        id: 'spring-water', name: 'Water for the tired Goron', bit: [4, 4], in: FIELD, opens: 'carry-friend',
        where: 'The worn-out Goron near Castle Town needs spring water. Kakariko’s elder hands you a barrel once Malo Mart’s bridge fund has 1,000 of your rupees. Keep it unbroken.',
        also: ['1,000 rupees to the shop’s fund', 'Lakebed Temple done'],
        at: { from: { thing: 'grA', room: 0 }, label: 'Tired Goron' },
    },
    {
        id: 'trail-cave', name: 'Hole off the mountain trail', bit: [1, 2], in: 'Death Mountain Trail',
        where: 'A hole in the ledges over the mountain trail holds it. A Goron gives you the lift once the mines are done.',
        also: ['Goron Mines done'],
        at: { chest: [3, 22] },
    },
    {
        id: 'mines-ceiling', name: 'Under the magnet ceiling', bit: [2, 1], in: MINES,
        where: 'Past the first elder, watch for a chest from the magnet ceiling: take the Iron Boots off above its northern corner.',
        needs: ['iron-boots'],
        at: { chest: [DUNGEON.mines, 20] },
    },
    {
        id: 'mines-beamos', name: 'Ledge over the two guard statues', bit: [2, 0], in: MINES,
        where: 'A ledge near the drawbridge and its two beam statues. The Iron Boots take you there along the wall’s magnet strip, heading south.',
        needs: ['iron-boots'],
        at: { chest: [DUNGEON.mines, 9] },
    },
    {
        id: 'charlo', name: 'Charlo’s collection', bit: [0, 0], in: 'Castle Town',
        where: 'Donate to Charlo, in a street by one of the side gates, until you have given 1,000 rupees. Small sums add up.',
        also: ['1,000 rupees in all'],
        at: { from: { thing: 'prayer', room: 2 }, label: 'Charlo' },
    },
    {
        id: 'spirit-spring', name: 'Behind Lanayru’s spring', bit: [0, 6], in: 'Lanayru Spring',
        where: 'Two torches wait in a room high behind Lanayru’s spring. Vines on the cave wall give your Clawshot the way up.',
        needs: ['clawshot', 'lantern'],
        at: { chest: [4, 29] },
    },
    {
        id: 'lake-cavern', name: 'Last room of the long cave', bit: [5, 0], in: 'Lake Hylia Cavern',
        where: 'Take plenty of bombs into the long cave by the lake’s howling stone, and set both torches burning in the very last room.',
        needs: ['lantern'], also: ['Bombs, a good many'],
        at: { chest: [26, 3] },
    },
    {
        id: 'falbi', name: 'Falbi’s flight', bit: [0, 4], in: LAKE,
        where: 'Fly a Cucco from Falbi’s (20 rupees) to the tower of platforms. Land right below the turning one.',
        also: ['20 rupees'],
        at: { chest: [4, 0] },
    },
    {
        id: 'plumm', name: 'Plumm’s fruit', bit: [1, 5], in: LAKE,
        where: 'Plumm’s flying game starts when a wolf howls at the grass by the shore. Top 10,000 points by chaining one kind of fruit.',
        needs: ['shadow-crystal'],
        at: { from: { thing: 'myna2', room: 0 }, label: 'Plumm' },
    },
    {
        id: 'chandelier', name: 'On the great chandelier', bit: [2, 2], in: 'Lakebed Temple',
        where: 'The great chandelier holds a chest. The targets above it take your Clawshot there from the upper floor.',
        needs: ['clawshot'],
        at: { chest: [DUNGEON.lakebed, 5] },
    },
    {
        id: 'lakebed-gate', name: 'Over the bridge past the wheels', bit: [2, 3], in: 'Lakebed Temple',
        where: 'A gate past a bridge, in the far lower room of the Clawshot’s wing, hides it: step on the switch and hook through. The water must be running on that side.',
        needs: ['clawshot'],
        at: { chest: [DUNGEON.lakebed, 8] },
    },
    {
        id: 'fishing-rock', name: 'On the rock in the pond', bit: [4, 6], in: 'Fishing Hole',
        where: 'On the rock arch mid-pond. Cast at it from a canoe; the Clawshot or boomerang work too.',
        needs: ['fishing-rod'],
        at: { loose: [11, 0] },
    },
    {
        id: 'grove-hole', name: 'Hole under the boulder', bit: [0, 3], in: 'Grotto 2', under: 'Lost Woods',
        where: 'Where you first chased down the Skull Kid, bomb the boulder, dig there, and cut through the plants below to the chest.',
        needs: ['shadow-crystal'], also: ['Bombs'],
        at: { chest: [27, 3] },
    },
    {
        id: 'boar-roast', name: 'The roast in the camp', bit: [0, 1], in: 'Bulblin Camp',
        where: 'Slash the boar roasting in a corner of the camp.',
        at: { from: { thing: 'Obj_rw', room: 1 }, label: 'Roast boar' },
    },
    {
        id: 'arbiters-sand', name: 'Over the sand in the hall of torches', bit: [2, 5], in: "Arbiter's Grounds",
        where: 'A north corner of the torch hall, cut off by quicksand. Clawshot across.',
        needs: ['clawshot'],
        at: { chest: [DUNGEON.arbiters, 19] },
    },
    {
        id: 'arbiters-rail', name: 'Halfway up the rail', bit: [2, 4], in: "Arbiter's Grounds",
        where: 'Ride the Spinner up the wall rail in a basement corner room, and stop off at the chest on the way.',
        needs: ['spinner'],
        at: { chest: [DUNGEON.arbiters, 26] },
    },
    {
        id: 'sled-race', name: 'Two races down the mountain', bit: [4, 0], in: 'Snowpeak', opens: 'grove-again',
        where: 'Out-race Yeto, then Yeta, down the mountain. Skip the jumps, and learn Yeta’s shortcut.',
        also: ['Snowpeak Ruins done'],
        at: { from: { thing: 'ykM', room: 1, layer: '3', isFirst: true }, label: 'Yeto' },
    },
    {
        id: 'ruins-chandeliers', name: 'Across the swinging lamps', bit: [2, 7], in: RUINS,
        where: 'Three hanging lamps make a path south to it, high in the entrance hall. Get them swinging with the Ball and Chain, starting at the north one.',
        needs: ['ball-and-chain'],
        at: { chest: [DUNGEON.snowpeak, 21] },
    },
    {
        id: 'ruins-floor', name: 'Through the cracked floor', bit: [2, 6], in: RUINS,
        where: 'Cracked boards in a southern corner upstairs: break through to the sealed room below.',
        also: ['Bombs, or the Ball and Chain'],
        at: { chest: [DUNGEON.snowpeak, 25] },
    },
    {
        id: 'time-barrier', name: 'Behind the electric fence', bit: [3, 0], in: TIME,
        where: 'The electric fence by this chest drops while the great statue stands on the switch in the room of moving walls, on your way back down.',
        needs: ['dominion-rod'],
        at: { chest: [DUNGEON.time, 12] },
    },
    {
        id: 'time-statues', name: 'Two small statues at once', bit: [3, 1], in: TIME,
        where: 'A chest appears for two small statues on their switches, down the two paths on the fifth floor’s south side.',
        needs: ['dominion-rod'],
        at: { chest: [DUNGEON.time, 5] },
    },
    {
        id: 'old-temple-statue', name: 'Behind a statue in the old temple', bit: [5, 3], in: 'Sacred Grove, the old temple',
        where: 'Behind the temple door, an owl statue at the end of the stairs covers the way in. Move it.',
        /* the rod works in there before its power is back elsewhere (daAlink_c::checkCopyRodTopUse) */
        needs: ['dominion-rod'],
        at: { chest: [7, 1] },
    },
    {
        /* the village changes, and its big Cucco asks, once this is set (d_com_inf_game.cpp) */
        id: 'twenty-cats', name: 'Twenty cats', bit: [3, 7], in: 'Hidden Village', opens: eventSet(0x2320),
        where: 'With Ilia’s memory restored, the big Cucco starts a cat hunt for a wolf. Find all 20, up on roofs and behind windows too, then dig at the spot you hear of.',
        needs: ['shadow-crystal'], also: ['Ilia’s memory back'],
        at: { loose: [3, 11] },
    },
    {
        id: 'city-plant', name: 'Ledge over the big plant', bit: [3, 2], in: CITY,
        where: 'Shimmy along the ledge by the gap, on the floor above the big plant’s round room. The chest is at the other end.',
        needs: ['double-clawshots'],
        at: { chest: [DUNGEON.city, 6] },
    },
    {
        id: 'city-peahats', name: 'From plant to flying plant', bit: [3, 3], in: CITY,
        where: 'It is on the south balcony outside the third floor. Flying plants carry your Clawshot there from the north door.',
        needs: ['double-clawshots'],
        at: { chest: [DUNGEON.city, 9] },
    },
    {
        id: 'palace-first', name: 'In the fog of the first wing', bit: [3, 5], in: PALACE,
        where: 'A first-wing wall hides a chest behind black fog. Slice it with the lit sword and Clawshot over.',
        needs: ['light-sword', 'clawshot'],
        at: { chest: [DUNGEON.palace, 30] },
    },
    {
        id: 'palace-second', name: 'In the fog of the second wing', bit: [3, 4], in: PALACE,
        where: 'A chest high in the wall as the second wing begins. The platform up to it hides under the pit’s fog, which your sword of light can cut.',
        needs: ['light-sword'],
        at: { chest: [DUNGEON.palace, 0] },
    },
];

export const heartEntries = (): Array<CollectibleEntry & { collectedBy: Condition }> =>
    HEARTS.map(h => ({
        id: h.id,
        name: h.name,
        icon: 'heart-piece',
        collectedBy: heartGot(h),
        ...sideEntry(h, heartPinId(h), isHeartOpen(h)),
    }));
