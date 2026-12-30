import type { Condition, Manual, ReferenceSection } from '@mabelguide/sdk';
import { CONTROLS } from './controls.js';
import { BOSS_GUIDE, ENEMY_GUIDE } from './foes.js';
import { HOW_IT_WORKS } from './how-it-works.js';
import { ITEM_GUIDE } from './item-guide.js';

/** Ref, page by page, in the order they are listed. */
export const reference: ReferenceSection[] = [CONTROLS, ITEM_GUIDE, ENEMY_GUIDE, BOSS_GUIDE, HOW_IT_WORKS];

/* a page of names none of which is told yet, or of things none of which is held, is left out */
const anyOf = (section: ReferenceSection, field: 'revealWhen' | 'done'): Condition => ({
    any: section.entries.flatMap(e => e[field] ?? []),
});

export const manual: Manual = {
    sections: [
        { id: 'controls', title: 'Controls', kind: 'controls', ref: CONTROLS.id },
        { id: 'items', title: 'Items', kind: 'items', ref: ITEM_GUIDE.id, revealWhen: anyOf(ITEM_GUIDE, 'done') },
        { id: 'enemies', title: 'Enemies', kind: 'items', ref: ENEMY_GUIDE.id, revealWhen: anyOf(ENEMY_GUIDE, 'revealWhen') },
        { id: 'bosses', title: 'Bosses', kind: 'items', ref: BOSS_GUIDE.id, revealWhen: anyOf(BOSS_GUIDE, 'revealWhen') },
        { id: 'how-it-works', title: 'How it works', kind: 'items', ref: HOW_IT_WORKS.id },
    ],
};
