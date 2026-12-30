import { guard, type Condition, type Walkthrough } from '@gameslate/sdk';
import { ELDIN_CHAPTERS } from './eldin.js';
import { LANAYRU_CHAPTERS } from './lanayru.js';
import { MIRROR_CHAPTERS } from './mirror.js';
import { ORDON_CHAPTERS } from './ordon.js';
import { SKY_CHAPTERS } from './sky.js';
import { placeNamed, type StoryChapter, type StoryStep } from './step.js';

/*
 * The main story from the first day to the last fight, a chapter for each stretch of it. What a step
 * says is done, it has from its own moment in the save, or from any later step of its chapter that
 * can't come first; the chapter's end closes them all. A step the story goes on without is ticked by its own moment only. So one missed bit never holds Next back.
 */

export const STORY: readonly StoryChapter[] = [
    ...ORDON_CHAPTERS,
    ...ELDIN_CHAPTERS,
    ...LANAYRU_CHAPTERS,
    ...MIRROR_CHAPTERS,
    ...SKY_CHAPTERS,
];

type Step = Walkthrough['chapters'][number]['steps'][number];

/** The Map's pin for the spot a step ends at: a chest is its own pin, anything else one of the step's. */
export const goalPinId = (step: StoryStep): string | undefined => {
    if (!step.goal) return undefined;
    const { at } = step.goal;
    return 'chest' in at ? `chest_${at.chest[0]}_${at.chest[1]}` : `goal_${step.id}`;
};

const anyOf = (conditions: readonly Condition[]): Condition => {
    const [only, ...more] = conditions;
    guard(only !== undefined, 'nothing to be any of');
    return more.length === 0 ? only : { any: [...conditions] };
};

/** A chapter's own end: its last step with a moment in the save. */
function endOf(chapter: StoryChapter): readonly Condition[] {
    const done = chapter.steps.flatMap(s => (s.done ? [s.done] : [])).at(-1);
    guard(done, `${chapter.id}: no step of it is ever done`);
    return done;
}

function doneOf(chapter: StoryChapter, i: number): Condition | undefined {
    const own = chapter.steps[i]?.done;
    if (!own) return undefined;
    if (chapter.steps[i]?.isOptional) return anyOf(own);
    const later = chapter.steps.slice(i + 1).flatMap(s => (s.isLoose ? [] : (s.done ?? [])));
    const all = new Map([...own, ...later].map(c => [JSON.stringify(c), c]));
    return anyOf([...all.values()]);
}

function stepOf(chapter: StoryChapter, step: StoryStep, i: number): Step {
    const done = doneOf(chapter, i);
    const pinId = goalPinId(step);
    const place = step.goal?.in ?? step.place;
    return {
        id: step.id,
        title: step.title,
        text: step.text,
        ...(done ? { done } : {}),
        ...(step.needs ? { needs: [...step.needs] } : {}),
        ...(pinId === undefined ? {} : { pinId }),
        ...(place === undefined ? {} : { locationId: placeNamed(place).id }),
        ...(step.revealWhen ? { revealWhen: step.revealWhen } : {}),
    };
}

/** What says a chapter is reached: the one before it is over, or a step of it is done. */
export function chapterReached(id: string): Condition {
    const n = STORY.findIndex(c => c.id === id);
    const [before, chapter] = [STORY[n - 1], STORY[n]];
    guard(before && chapter, `no chapter "${id}" comes after another`);
    return anyOf([...endOf(before), ...chapter.steps.flatMap(s => s.done ?? [])]);
}

export const walkthrough: Walkthrough = {
    chapters: STORY.map((chapter, n) => {
        const steps = chapter.steps.map((s, i) => stepOf(chapter, s, i));
        return {
            id: chapter.id,
            title: chapter.title,
            locationId: placeNamed(chapter.place).id,
            /* a chapter's title and steps tell what is coming: held back until the one before is over */
            ...(n > 0 ? { revealWhen: chapterReached(chapter.id) } : {}),
            steps,
        };
    }),
};
