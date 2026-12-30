/*! Derived from zeldaret/tp (CC0-1.0): which moment raises each story flag (d_save_event_bit_labels, d_msg_flow.cpp and the actors that call dComIfGs_onEventBit) */
import { been } from '../save-flags.js';
import { event, got, ITEM, ROOMS_OF, type StoryChapter } from './step.js';

const ORDON = 'Ordon Village';
const FARON = 'Faron Woods';

/** From the first day to the light over Faron Woods. */
export const ORDON_CHAPTERS: readonly StoryChapter[] = [
    {
        id: 'ordon',
        title: 'Days in Ordon',
        place: ORDON,
        steps: [
            {
                id: 'fetch-horse',
                title: 'Fetch your horse from the spring',
                text: 'Ilia is washing your horse at Ordon Spring, a short walk out of the village past your own house. Speak to Ilia, then blow a blade of the horseshoe-shaped grass there: your horse comes to it anywhere that grass grows.',
                done: [event(0x1580), event(0x4720)],
                goal: { in: 'Ordon Spring', label: 'Ilia', at: { thing: 'Yelia', room: 1, layer: '0' } },
            },
            {
                id: 'herd-goats',
                title: 'Herd the goats for Fado',
                text: 'Ride through the village and up to the ranch, where Fado waits. Stay behind each goat, with the barn ahead of it, and whoop; one that is pushed too hard turns and charges.',
                done: [event(0x4a40)],
                goal: { in: 'Ordon Ranch', label: 'Fado', at: { thing: 'Aru', room: 0, layer: '2' } },
            },
            {
                id: 'find-cradle',
                title: 'Get the lost cradle back',
                text: 'Next morning Uli is looking for a cradle: a monkey by the stream has it. Climb the vines to Jaggle on the high ledge, cross the ledges beyond to the hawk-shaped grass, blow it, and send the hawk at the monkey.',
                done: [event(0x4601)],
                goal: { in: ORDON, label: 'Cradle', at: { thing: 'BbKago', room: 0 } },
            },
            {
                id: 'cradle-home',
                title: 'Carry the cradle home with Uli',
                text: 'Take it to Uli by the water and follow slowly to the house. The Fishing Rod is your thanks.',
                done: [got(ITEM.fishingRod), event(0x0304)],
                goal: { in: ORDON, label: 'Uli', at: { thing: 'Uri', room: 0, layer: '1' } },
            },
            {
                id: 'feed-cat',
                title: 'Fish for the shop’s cat',
                text: 'The shop’s cat sulks on the little dock by the mill, and Sera sells nothing until it is home. Stand beside the cat, cast, and pull once the float goes under; it may take a second fish.',
                done: [event(0x1001)],
                needs: ['fishing-rod'],
                goal: { in: ORDON, label: 'Cat', at: { thing: 'Npc_ne', room: 0, layer: '1', isFirst: true } },
            },
            {
                id: 'slingshot',
                title: 'Buy the slingshot',
                text: 'Sera sells it for 30 rupees at the shop. If you are short, cut grass and break the pumpkins and pots about the village.',
                done: [got(ITEM.slingshot), event(0x4902)],
                goal: { in: "Sera's Sundries", label: 'Sera', at: { thing: 'Seira', room: 1, layer: '0' } },
            },
            {
                id: 'wooden-sword',
                title: 'Open the chest left in your house',
                text: 'The chest upstairs at home holds a sword to practise with. First put on a slingshot show for the children, then shoot the spider off your ladder.',
                done: [got(ITEM.woodenSword), event(0x0240)],
                needs: ['slingshot'],
                goal: { in: "Link's House", label: 'The chest upstairs', at: { chest: [0, 4] } },
            },
            {
                id: 'sword-lesson',
                title: 'Show Talo the sword',
                text: 'Outside your house, do each move the children ask for on the scarecrow. A monkey ends the lesson, and Talo runs off after it.',
                done: [event(0x0240), event(0x1880)],
                goal: { in: ORDON, label: 'Talo', at: { thing: 'Taro', room: 1, layer: '4' } },
            },
            {
                id: 'lantern',
                title: 'Follow Talo into the woods',
                text: 'Cross the bridge into Faron Woods and jump the gate on horseback. Where the path splits, go to Coro at the little house first: the Lantern is free, and the way on is dark.',
                done: [got(ITEM.lantern), event(0x0f01)],
                goal: { in: FARON, label: 'Coro', at: { thing: 'Kkri', room: 4, layer: '0' } },
            },
            {
                id: 'rescue-talo',
                title: 'Free Talo from the cage',
                text: 'Take the other fork into the cave and burn the webs with the Lantern. In the woods beyond, a small cave holds a chest with the key to the locked gate. Past the gate and up the slope, beat the guards and break the cage Talo is in.',
                done: [event(0x4c01)],
                needs: ['lantern'],
                goal: { in: FARON, label: 'Talo', at: { thing: 'Taro', room: 6, layer: '1' } },
            },
            {
                id: 'lend-sword',
                title: 'Lend Talo your wooden sword',
                text: 'Talo wants your sword. After the next morning’s goat herding, which has no time limit, the children are waiting outside your house.',
                done: [event(0x0302)],
                goal: { in: ORDON, label: 'Talo', at: { thing: 'Taro', room: 1, layer: '0', isFirst: true } },
            },
            {
                id: 'back-to-spring',
                title: 'Follow Colin to the spring',
                text: 'With the gate closed, reach Ilia by the crawl hole in the rock beside the clearing below.',
                done: [event(0x0580)],
                goal: { in: 'Ordon Spring', label: 'Ilia', at: { thing: 'Yelia', room: 1, layer: '1' } },
            },
        ],
    },
    {
        id: 'cell',
        title: 'The cell',
        place: 'Castle Town Sewers',
        steps: [
            {
                id: 'leave-cell',
                title: 'Dig out of the cell',
                text: 'Pull at the chain until someone comes to break it. Then smash the boxes in the corner and dig at the soft ground they hid, under the bars.',
                done: [event(0x0540)],
                goal: { in: 'Castle Town Sewers', label: 'Soft ground', at: { thing: 'Digholl', room: 0 } },
            },
            {
                id: 'open-way',
                title: 'Open the way out of the cells',
                text: 'A hanging chain in the neighbouring cell opens the sewer gate. Leap up and catch it in your teeth.',
                done: [been(ROOMS_OF.sewers, 1)],
                goal: { in: 'Castle Town Sewers', label: 'Chain', at: { thing: 'Wchain', room: 0 } },
            },
            {
                id: 'climb-tower',
                title: 'Climb to the tower room',
                text: 'Two chains set the water high or low. The way out is a gap under the bars. Beyond it, climb the tower to a window and cross the roofs.',
                done: [event(0x0508), event(0x0502)],
                goal: { in: 'Castle Town Sewers', label: 'Tower room', at: { thing: 'ZelR', room: 3 } },
            },
        ],
    },
    {
        id: 'ordon-night',
        title: 'Ordon by night',
        place: ORDON,
        steps: [
            {
                id: 'take-shield',
                title: 'Take the shield from the mill',
                text: 'It is up in the loft of Jaggle’s water-wheel house: two charges into the wall knock the Shield down. The way in is the open window, reached over Hanch’s rock. Bo and Jaggle’s talk, heard from the grass by the water, tips you off.',
                done: [got(ITEM.ordonShield), event(0x0d80)],
                goal: { in: "Jaggle's House", label: 'Shield', at: { thing: 'wshield', room: 2 } },
            },
            {
                id: 'take-sword',
                title: 'Take the sword from Rusl’s house',
                text: 'Keep out of sight of Rusl and Uli. Use your senses at the side of the house to see the patch where you can dig your way in to the sword.',
                done: [got(ITEM.ordonSword), event(0x2c04)],
                isLoose: true,
                goal: { in: "Rusl's House", label: 'Sword', at: { thing: 'sword', room: 5 } },
            },
            {
                id: 'spring-spirit',
                title: 'Take them to the spring',
                text: 'With both sword and shield, go to the spring. One beast of shadow drops in: leap on it and bite, twice over. Then a spirit of light speaks to you.',
                done: [event(0x0680)],
                goal: { in: 'Ordon Spring', label: 'Spring', at: { thing: 'FSeirei', room: 1, layer: '2' } },
            },
        ],
    },
    {
        id: 'faron-tears',
        title: 'The dark over Faron Woods',
        place: FARON,
        steps: [
            {
                id: 'faron-vessel',
                title: 'Find the light in Faron’s spring',
                text: 'Walk through the wall of twilight. Three shadow beasts meet you: beat one, then hold the attack button until the ring round you covers the last two and let go, for one left standing wakes the others. The light in the spring gives you a vessel to fill.',
                done: [event(0x1380)],
                goal: { in: FARON, label: 'Spring', at: { thing: 'Seirei', room: 1 } },
            },
            {
                id: 'faron-tears-all',
                title: 'Fill the vessel with tears of light',
                text: 'The game’s own map shows each insect as a white dot, and your senses let you see and bite it. They are along the path, in and about Coro’s house, past the gate you dig under, and across the poisoned clearing to the temple’s steps. Ram walls and trees to shake down the ones up high.',
                done: [event(0x0610)],
                place: FARON,
            },
            {
                id: 'gate-key',
                title: 'Get the gate key from Coro',
                text: 'Digging under the gate is out now, so see Coro at his house for the key. Buy his oil for 100 rupees too and the bottle stays yours.',
                done: [got(ITEM.faronKey)],
                goal: { in: FARON, label: 'Coro', at: { thing: 'Kkri', room: 4, layer: '2' } },
            },
            {
                id: 'reach-forest-temple',
                title: 'Cross the mist to the temple in the woods',
                text: 'A monkey snatches your Lantern and walks into the poison mist with it: stay close, the light keeps the mist off. Take the Lantern back on the far side and fill it. A golden wolf before the temple teaches you a sword move, and fire clears the web over the entrance.',
                done: [been(ROOMS_OF.forest, 22)],
                needs: ['lantern'],
                goal: { in: FARON, label: 'temple', at: { wayTo: 'Forest Temple' } },
            },
        ],
    },
];
