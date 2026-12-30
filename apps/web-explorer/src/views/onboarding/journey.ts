import type { Stage } from '../../components/AdoptionJourney';

/**
 * The adoption curve in plain words, for the Onboarding overview. Simplified from the
 * Adoption case (`views/cookbook/case/adoption/data.ts`), where the full story is told.
 */

export const STAGES: Stage[] = [
  {
    id: 'denial',
    name: 'Denial',
    when: 'Weeks 1–2',
    mood: '“Our code is too old for AI to help.”',
    happened: 'Early sessions take longer than writing the code by hand.',
    moved: 'Make the repos AI-ready: project docs, skills, tool access and a map of the code.',
  },
  {
    id: 'resistance',
    name: 'Resistance',
    when: 'Weeks 2–3',
    mood: '“Why write the docs first? This slows us down.”',
    happened: 'The hardest workshops. Old team habits push back.',
    moved: 'Review sessions without names. Share trends, never blame people.',
  },
  {
    id: 'acceptance',
    name: 'Acceptance',
    when: 'Weeks 4–5',
    mood: '“It works when the context is right.”',
    happened: 'Workshops go weekly. Teams start sharing results.',
    moved: 'Numbers show more commits made with AI each week.',
  },
  {
    id: 'advocacy',
    name: 'Advocacy',
    when: 'Week 6 on',
    mood: '“This is how we build now.”',
    happened: 'Every team delivers through the harness.',
    moved: 'Real features ship this way.',
  },
];

export const LOOP = [
  { title: 'Meet', body: 'Teams meet every week and share what worked.' },
  { title: 'Listen', body: 'Note where the harness gets in the way.' },
  { title: 'Improve', body: 'Fix the skills, agents and templates in every repo.' },
  { title: 'Measure', body: 'Check that the fix helped.' },
];
