/*! Derived from zeldaret/tp (CC0-1.0): which moment raises each story flag (d_save_event_bit_labels, d_msg_flow.cpp and the actors that call dComIfGs_onEventBit) */
import { been, bigKeyGot, bossFell, relicGot } from '../save-flags.js';
import { BAG_SLOTS, bagId } from '../items.js';
import { BOSS_ROOM, DUNGEON, event, got, ITEM, ROOMS_OF, type StoryChapter } from './step.js';

const TEMPLE = 'Lakebed Temple';

/** From the bombs of Kakariko to the sword in the grove. */
export const LANAYRU_CHAPTERS: readonly StoryChapter[] = [
    {
        id: 'lanayru-tears',
        title: 'The river that stopped',
        place: 'Lake Hylia',
        steps: [
            {
                id: 'buy-bombs',
                title: 'Buy bombs from Barnes',
                text: 'With the mines at peace, Barnes sells again in Kakariko: 120 rupees for a bag with bombs in it. Boulders block the road on, past the great bridge to the far half of the field.',
                done: BAG_SLOTS.map((_, i) => ({ has: bagId(i + 1) })),
                goal: { in: "Barnes' Bombs", label: 'Barnes', at: { thing: 'Bans', room: 1, layer: '2' } },
            },
            {
                id: 'follow-ilia',
                title: 'Follow Ilia’s scent into Castle Town',
                text: 'Ride over the Bridge of Eldin, bomb the boulders and go through the twilight. A pouch lies on the road: learn its scent, and follow it through Castle Town to Telma’s Bar. Listen to Telma, then to the soldiers at the map.',
                done: [event(0x2101), event(0x4520), event(0x5180)],
                goal: { in: "Telma's Bar", label: 'Telma', at: { thing: 'The', room: 5, layer: 'e' } },
            },
            {
                id: 'burning-bridge',
                title: 'Get off the burning bridge',
                text: 'Use a box to make a step up. The way off is down into the water.',
                done: [been(ROOMS_OF.lakeHylia, 0)],
                goal: { in: 'Hyrule Field', label: 'Bridge', at: { thing: 'E_rdy', room: 13, layer: 'e' } },
            },
            {
                id: 'fly-upriver',
                title: 'Take a ride up the river',
                text: 'The lake has all but dried up. Near Fyer’s cannon a raider calls down a great bird: dodge its dives, leap at it as it swoops, and it becomes your ride up the gorge. From where it lets you down, climb the frozen falls to Zora’s Domain.',
                done: [been(ROOMS_OF.zorasDomain, 0), event(0x5d10), event(0x5d01)],
                goal: { in: 'Lake Hylia', label: 'Fyer', at: { thing: 'Toby', room: 0, layer: 'e' } },
            },
            {
                id: 'melt-ice',
                title: 'Melt the ice over Zora’s Domain',
                text: 'Beat the shadow beasts in the throne room and see what lies under the ice. The hot rock that crashed on the Death Mountain trail can melt it: warp there, stand by the rock and have it warped to the throne room.',
                done: [event(0x0880)],
                goal: { in: 'Death Mountain Trail', label: 'Hot rock', at: { thing: 'BigVolc', room: 3 } },
            },
            {
                id: 'lanayru-vessel',
                title: 'Find the light in Lanayru’s spring',
                text: 'Ride the freed water down to the lake, now full, and go into the cave on its shore where the spring is.',
                done: [event(0x4b04)],
                goal: { in: 'Lanayru Spring', label: 'Spring', at: { thing: 'Seirei', room: 1 } },
            },
            {
                id: 'lanayru-tears-all',
                title: 'Fill the vessel with tears of light',
                text: 'White dots on the game’s own map: round the lake, along the river (howl at the reeds on the shore to call the bird, and ram the flying ones from its back), in Zora’s Domain and by Telma’s Bar. The last is a huge one on the lake: when it floats on its back, jump on and strike all its legs at once.',
                done: [event(0x0c02)],
                place: 'Lake Hylia',
            },
        ],
    },
    {
        id: 'escort',
        title: 'The wagon to Kakariko',
        place: "Telma's Bar",
        steps: [
            {
                id: 'meet-telma',
                title: 'Find Ilia at Telma’s Bar',
                text: 'Get back to Castle Town: Fyer’s cannon by the lake shoots you up to the field for a few rupees. At the bar, Telma asks for someone to guard a wagon to Kakariko.',
                done: [event(0x0820), event(0x0840)],
                goal: { in: "Telma's Bar", label: 'Telma', at: { thing: 'The', room: 5, layer: '2' } },
            },
            {
                id: 'guard-wagon',
                title: 'Guard the wagon to Kakariko',
                text: 'On the bridge, shoot the raiders’ chief from the saddle as you ride at each other, twice, and take the key. Then keep by the wagon: shoot the archers and the birds that carry bombs, and put its fires out with the Gale Boomerang.',
                done: [event(0x0810)],
                needs: ['bow', 'gale-boomerang'],
                place: 'Hyrule Field',
            },
            {
                id: 'zora-armor',
                title: 'Follow the spirit to the Zora Armor',
                text: 'A spirit waits outside the sanctuary at night. Follow it into the graveyard and through the low hole at the back to a grave by the water, where the Zora Armor is yours.',
                done: [got(ITEM.zoraArmor), event(0x0804)],
                goal: { in: 'Kakariko Graveyard', label: 'Grave', at: { thing: 'zrZ', room: 0 } },
            },
            {
                id: 'enter-lakebed',
                title: 'Get into the temple under the lake',
                text: 'Sell your bombs back to Barnes and buy Water Bombs. In the Zora Armor, sink with the Iron Boots to the deepest part of Lake Hylia. The door’s rock is out of reach. A first Water Bomb on the bubbles below starts a strong stream: let a second one rise in it.',
                done: [been(ROOMS_OF.lakebed, 0)],
                needs: ['zora-armor', 'iron-boots'],
                goal: { in: 'Lake Hylia', label: 'temple', at: { wayTo: TEMPLE } },
            },
        ],
    },
    {
        id: 'lakebed-temple',
        title: TEMPLE,
        place: TEMPLE,
        steps: [
            {
                id: 'clawshot',
                title: 'Beat the toad for the Clawshot',
                text: 'Hang on the levers to turn the stair in the round middle room, and let the water down from the top of one tower to turn the great cogs. Past them, swim down through the flooded tunnel and look up. When the toad lands after a leap, hit its tongue. The toad’s chest holds the prize.',
                done: [got(ITEM.clawshot)],
                needs: ['zora-armor', 'iron-boots', 'bow'],
                goal: { in: "Lakebed Temple, miniboss's room", label: 'The toad’s chest', at: { chest: [DUNGEON.lakebed, 0] } },
            },
            {
                id: 'lakebed-big-key',
                title: 'Get the Big Key',
                text: 'Clawshot up the other tower and let its water go too. The Big Key chest is under a floor that a ceiling switch opens. The way there is under water.',
                done: [bigKeyGot(DUNGEON.lakebed)],
                needs: ['clawshot', 'zora-armor', 'iron-boots'],
                goal: { in: TEMPLE, label: 'Big Key chest', at: { chest: [DUNGEON.lakebed, 12] } },
            },
            {
                id: 'lakebed-door',
                title: 'Go down the middle room to the boss’s door',
                text: 'With both waters running, the pool in the round middle room is full enough to reach the boss’s door inside its pillar. Beyond, sink all the way down in the Iron Boots.',
                done: [been(ROOMS_OF.lakebed, BOSS_ROOM)],
                needs: ['iron-boots', 'zora-armor'],
                goal: { in: TEMPLE, label: 'Boss’s door', at: { bossDoor: true } },
            },
            {
                id: 'morpheel',
                title: 'Defeat Morpheel',
                text: 'The eye is the target in both halves. Wear the Iron Boots for the first and take them off for the second.',
                done: [bossFell(DUNGEON.lakebed)],
                needs: ['clawshot', 'iron-boots', 'zora-armor'],
                revealWhen: been(ROOMS_OF.lakebed, BOSS_ROOM),
                goal: { in: "Lakebed Temple, boss's room", label: 'Morpheel', at: { thing: 'B_ob', room: 50 } },
            },
            {
                id: 'lakebed-prize',
                title: 'Take what the boss leaves',
                text: 'Pick up the Heart Container before you go, then step into the light on the floor.',
                done: [relicGot('fused', 2), event(0x0904)],
                place: "Lakebed Temple, boss's room",
            },
        ],
    },
    {
        id: 'carry-friend',
        title: 'A friend in need',
        place: 'Castle Town',
        steps: [
            {
                id: 'cats-window',
                title: 'Get into Telma’s Bar by the window',
                text: 'You are left at the spring in no shape to talk to people. Get to Castle Town and Telma’s Bar; you are thrown out, but the cat in the alley, Louise, shows you a window. Push the crate up to the others and climb in.',
                done: [event(0x2440)],
                goal: { in: 'Castle Town', label: 'Louise', at: { thing: 'Peru', room: 3, layer: '1' } },
            },
            {
                id: 'golden-house',
                title: 'Cross the beams to the next house',
                text: 'Walk the ropes over the bar without knocking a pot down, and listen on the way. They lead to the house of Jovani, turned to gold: beat the ghost there and take its soul, and Jovani opens the way to the waterway.',
                done: [event(0x3880)],
                goal: { in: "Jovani's House", label: 'Ghost', at: { thing: 'E_hp', room: 5 } },
            },
            {
                id: 'princess-again',
                title: 'Climb to the tower room again',
                text: 'The waterway leads back to the tower you climbed before. A hanging chain opens it, and a stick lit at a torch burns the webs. The last bridge can only be crossed in a gust.',
                done: [event(0x1e08)],
                goal: { in: 'Castle Town Sewers', label: 'Tower room', at: { thing: 'ZelRo', room: 3 } },
            },
        ],
    },
    {
        id: 'sacred-grove',
        title: 'The sword in the woods',
        place: 'Lost Woods',
        steps: [
            {
                id: 'help-monkey',
                title: 'Help the monkey near the temple',
                text: 'Save the monkey to open a path to the Lost Woods. Your rider’s jumps start you along it.',
                done: [been(ROOMS_OF.lostWoods, 3)],
                goal: { in: 'Faron Woods', label: 'Monkey', at: { thing: 'Saru', room: 6, layer: 'e' } },
            },
            {
                id: 'skull-kid',
                title: 'Catch the piper in the Lost Woods',
                text: 'Howl at the second stone and a child with a lantern and a horn runs off. Follow the music, louder as you near, and bite when you find the player; do it again until the last clearing, where a hit between the puppets’ attacks ends it. The way on opens, to the Sacred Grove.',
                done: [been(ROOMS_OF.lostWoods, 1)],
                goal: { in: 'Lost Woods', label: 'Sacred Grove', at: { wayTo: 'Sacred Grove' } },
            },
            {
                id: 'stone-guards',
                title: 'Put the stone guards back in place',
                text: 'Howl on the mark in the floor and two stone guards wake. Each hop you make moves them too, the one your way and the other against it. Get both onto their two marked tiles together, and never onto your own.',
                done: [event(0x1c04)],
                goal: { in: 'Sacred Grove', label: 'Stone guards', at: { thing: 'Sekizoa', room: 1, layer: '' } },
            },
            {
                id: 'master-sword',
                title: 'Draw the sword',
                text: 'Walk up to the sword in the clearing beyond. You can now change shape whenever you like, away from people.',
                done: [got(ITEM.masterSword), event(0x2020)],
                goal: { in: 'Sacred Grove', label: 'Sword', at: { thing: 'mstrsrd', room: 1 } },
            },
        ],
    },
];
