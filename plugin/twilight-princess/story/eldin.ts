/*! Derived from zeldaret/tp (CC0-1.0): which moment raises each story flag (d_save_event_bit_labels, d_msg_flow.cpp and the actors that call dComIfGs_onEventBit) */
import { been, bossFell, bigKeyGot, relicGot } from '../save-flags.js';
import { BOSS_ROOM, DUNGEON, event, got, ITEM, MINIBOSS_ROOM, ROOMS_OF, type StoryChapter } from './step.js';

const TEMPLE = 'Forest Temple';
const MINES = 'Goron Mines';
const KAKARIKO = 'Kakariko Village';
/** The room under the sanctuary: the scene there raises the flag, and skipping it doesn't. */
const CELLAR = 7;

/** From the Forest Temple to the end of the Goron Mines. */
export const ELDIN_CHAPTERS: readonly StoryChapter[] = [
    {
        id: 'forest-temple',
        title: TEMPLE,
        place: TEMPLE,
        steps: [
            {
                id: 'four-monkeys',
                title: 'Free four monkeys',
                text: 'Break the first monkey’s cage, burn the webs, and let it lead you; light the four torches in the middle room to raise its stairs. Each freed monkey helps you swing further, and four of them carry you over the great gap to the big baboon.',
                done: [been(ROOMS_OF.forest, MINIBOSS_ROOM)],
                needs: ['lantern'],
                place: TEMPLE,
            },
            {
                id: 'gale-boomerang',
                title: 'Win the Gale Boomerang',
                text: 'Roll into the pole the baboon stands on when it stops to throw, and strike once it is down. It drops the Gale Boomerang; spin the vane over the door with that to get out.',
                done: [got(ITEM.boomerang)],
                goal: { in: "Forest Temple, miniboss's room", label: 'Baboon', at: { thing: 'E_mk', room: 51 } },
            },
            {
                id: 'forest-big-key',
                title: 'Open the gate of four vanes',
                text: 'In the room off the middle one, the marks on the floor join four vanes in a zigzag. Aim the boomerang at each in that order and let go: the gate opens on the Big Key chest.',
                done: [bigKeyGot(DUNGEON.forest)],
                needs: ['gale-boomerang'],
                goal: { in: TEMPLE, label: 'Big Key chest', at: { chest: [DUNGEON.forest, 38] } },
            },
            {
                id: 'eight-monkeys',
                title: 'Free the other four monkeys',
                text: 'The boomerang turns the bridges, cuts hanging cages down and carries a bomb spider to a rock or a plant. With all eight free, they make a chain over the last gap to the boss’s door.',
                done: [been(ROOMS_OF.forest, BOSS_ROOM)],
                needs: ['gale-boomerang'],
                goal: { in: TEMPLE, label: 'Boss’s door', at: { bossDoor: true } },
            },
            {
                id: 'diababa',
                title: 'Defeat Diababa',
                text: 'The insects hanging round the room are bombs, and later a monkey brings more. Use the boomerang to carry them to the heads. The eye is the weak spot.',
                done: [bossFell(DUNGEON.forest)],
                needs: ['gale-boomerang'],
                revealWhen: been(ROOMS_OF.forest, BOSS_ROOM),
                goal: { in: "Forest Temple, boss's room", label: 'Diababa', at: { thing: 'B_bq', room: 50 } },
            },
            {
                id: 'forest-prize',
                title: 'Take what the boss leaves',
                text: 'Pick up the Heart Container before you go, then step into the light on the floor. Your companion takes the other thing the boss kept as you leave.',
                done: [relicGot('fused', 0), event(0x0602)],
                place: "Forest Temple, boss's room",
            },
        ],
    },
    {
        id: 'eldin-tears',
        title: 'The road to Kakariko',
        place: KAKARIKO,
        steps: [
            {
                id: 'gorge-bridge',
                title: 'Bring back the gorge’s bridge',
                text: 'Cross Hyrule Field to the wall of twilight and sniff the wooden sword on the road past it. The trail stops at Kakariko Gorge, where the bridge is gone: it leans on a rock in the north of Faron Woods. Warp there, stand by the bridge and have it warped to the gorge.',
                done: [event(0x0620)],
                goal: { in: 'Faron Woods', label: 'Bridge', at: { thing: 'WarpBrg', room: 6 } },
            },
            {
                id: 'eldin-vessel',
                title: 'Find the light in Kakariko’s spring',
                text: 'The scent trail ends inside the village, so dig under its gate. The Spring lights up once the three shadow beasts are down; the final pair must fall together.',
                done: [event(0x1a01)],
                goal: { in: KAKARIKO, label: 'Spring', at: { thing: 'Seirei', room: 0 } },
            },
            {
                id: 'find-children',
                title: 'Look for the children in the sanctuary',
                text: 'The way into the sanctuary is through its roof. Light all four candles to open the cellar.',
                done: [event(0x0710), been(ROOMS_OF.kakarikoHouses, CELLAR)],
                goal: { in: "Renado's Sanctuary", label: 'Sanctuary', at: { thing: 'Len', room: 0, layer: 'e' } },
            },
            {
                id: 'eldin-tears-all',
                title: 'Fill the vessel with tears of light',
                text: 'White dots on the game’s own map again. In the village they hide in the houses, the inn’s chimney, the shop and the bomb store: light fires to smoke them out, and leave the bomb store at once when it catches. The last ones are up the Death Mountain trail.',
                done: [event(0x0708)],
                place: KAKARIKO,
            },
        ],
    },
    {
        id: 'gorons',
        title: 'The Gorons’ mountain',
        place: 'Death Mountain Trail',
        steps: [
            {
                id: 'turned-back',
                title: 'Try the mountain trail',
                text: 'Walk up the trail from Kakariko. A Goron rolls you straight back down: you need a way to stand firm.',
                done: [event(0x1410), event(0x0601), event(0x1c20)],
                goal: { in: 'Death Mountain Trail', label: 'Goron', at: { thing: 'Obj_grA', room: 0, layer: '0', isFirst: true } },
            },
            {
                id: 'tame-horse',
                title: 'Ask Renado, then calm your horse',
                text: 'Renado says Mayor Bo of Ordon once got past the Gorons. Your horse bolts through the village: jump on and hold tight until it calms.',
                done: [event(0x0601)],
                goal: { in: KAKARIKO, label: 'Renado', at: { thing: 'Len', room: 0, layer: '0', isFirst: true } },
            },
            {
                id: 'iron-boots',
                title: 'Wrestle Bo for the Iron Boots',
                text: 'Ride home to Ordon and talk to Bo outside the big house at the far end. Grab and push; when the other lunges, step aside, then grab again. After the second win the Iron Boots are in the chest.',
                done: [got(ITEM.ironBoots), event(0x1c20)],
                goal: { in: 'Ordon Village', label: 'Bo', at: { thing: 'Bou', room: 0, layer: '4' } },
            },
            {
                id: 'save-colin',
                title: 'Ride after the raiders and save Colin',
                text: 'Raiders strike as you come back to Kakariko. Chase their chief over the field and strike from the saddle, then face the charge on the great bridge: wait, swerve to one side at the last moment, and strike as you pass.',
                done: [event(0x0780)],
                needs: ['ordon-sword'],
                place: 'Hyrule Field',
            },
            {
                id: 'climb-trail',
                title: 'Climb to the Gorons’ hall',
                text: 'Put the Iron Boots on just before a Goron rolls at you and throw it aside. Higher up, let a curled Goron launch you to the next ledge, and wear the boots to walk through the steam.',
                done: [been(ROOMS_OF.goronHall, 0)],
                needs: ['iron-boots'],
                goal: { in: 'Death Mountain Trail', label: 'Gorons’ hall', at: { wayTo: "Goron Elder's Hall" } },
            },
            {
                id: 'wrestle-elder',
                title: 'Win the elder’s wrestling match',
                text: 'Wear the Iron Boots in the ring, or the elder can’t be moved. One push over the edge is enough, and the way into the mines is yours.',
                done: [event(0x0704)],
                needs: ['iron-boots'],
                goal: { in: "Goron Elder's Hall", label: 'Elder', at: { thing: 'grD1', room: 0 } },
            },
        ],
    },
    {
        id: 'goron-mines',
        title: MINES,
        place: MINES,
        steps: [
            {
                id: 'gor-amoto',
                title: 'Get the first key shard from Gor Amoto',
                text: 'Iron Boots press the heavy switches that put the flames out, and hold you to the magnets that lift you to the ceiling. Three elders each hold a piece of the Big Key: Gor Amoto is past the flooded room, along the magnetic ceiling.',
                done: [got(ITEM.keyShard1), event(0x3008)],
                needs: ['iron-boots'],
                goal: { in: MINES, label: 'Gor Amoto', at: { thing: 'grS', room: 14 } },
            },
            {
                id: 'gor-ebizo',
                title: 'Get the second from Gor Ebizo',
                text: 'Ride the magnet crane over the lava, cut the ropes that hold the drawbridges, and cross the open yard. The long turning platform has magnetic patches: let the boots hold you as it rolls. Gor Ebizo waits beyond it.',
                done: [got(ITEM.keyShard2), event(0x3702)],
                needs: ['iron-boots'],
                goal: { in: MINES, label: 'Gor Ebizo', at: { thing: 'grO', room: 17 } },
            },
            {
                id: 'heros-bow',
                title: 'Beat the armoured Goron for the bow',
                text: 'Three throws over the edge win the way to the bow’s chest. Hit his belly to make him roll at you, then catch him with the Iron Boots on.',
                done: [got(ITEM.bow)],
                needs: ['iron-boots'],
                goal: { in: MINES, label: 'The bow’s chest', at: { chest: [DUNGEON.mines, 6] } },
            },
            {
                id: 'gor-liggs',
                title: 'Get the last from Gor Liggs',
                text: 'An arrow in the red light stops each stone guardian, and then you can pull it aside. One hides the way to Gor Liggs, who completes the Big Key.',
                done: [got(ITEM.keyShard3), event(0x3701), bigKeyGot(DUNGEON.mines)],
                needs: ['bow'],
                goal: { in: MINES, label: 'Gor Liggs', at: { thing: 'grR', room: 16 } },
            },
            {
                id: 'mines-door',
                title: 'Shoot your way to the boss’s door',
                text: 'Arrows cut the drawbridge ropes, hit the crystals that start the magnet cranes, and clear the archers in the yard. The boss’s door is across the yard you came through.',
                done: [been(ROOMS_OF.mines, BOSS_ROOM)],
                needs: ['bow', 'iron-boots'],
                goal: { in: MINES, label: 'Boss’s door', at: { bossDoor: true } },
            },
            {
                id: 'fyrus',
                title: 'Defeat Fyrus',
                text: 'An arrow in the eye stuns it. Its chains can then topple it, with the Iron Boots for weight.',
                done: [bossFell(DUNGEON.mines)],
                needs: ['bow', 'iron-boots'],
                revealWhen: been(ROOMS_OF.mines, BOSS_ROOM),
                goal: { in: "Goron Mines, boss's room", label: 'Fyrus', at: { thing: 'E_fm', room: 50 } },
            },
            {
                id: 'mines-prize',
                title: 'Take what the boss leaves',
                text: 'Pick up the Heart Container before you go, then step into the light on the floor.',
                done: [relicGot('fused', 1)],
                place: "Goron Mines, boss's room",
            },
        ],
    },
];
