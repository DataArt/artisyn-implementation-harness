/**
 * Blog posts, newest first. Each post is a short summary written for this site, with a link to
 * the full article where it was published. Adding an entry adds its menu item, hub card, page,
 * sitemap entry and structured data. Plain Node imports this file (through routes.ts), so it
 * keeps to erasable TypeScript.
 */

export type Post = {
  slug: string;
  title: string;
  /** One line for the hub card, the menu and the meta description. */
  description: string;
  /** ISO date, `YYYY-MM-DD`. */
  datePublished: string;
  author: string;
  /** The author's profile page, for the structured data. */
  authorUrl?: string;
  /** The summary, one string per paragraph. */
  summary: string[];
  /** One key quote from the article. */
  quote: string;
  /** In public/; also the post's social image. */
  cover: { path: string; width: number; height: number; alt: string };
  mediumUrl: string;
  linkedinUrl?: string;
};

/** The Unit of Work post's slug; other pages link to it by this name. */
export const UNIT_OF_WORK_SLUG = 'rethinking-the-unit-of-work-in-the-age-of-ai';

export const POSTS: readonly Post[] = [
  {
    slug: UNIT_OF_WORK_SLUG,
    title: 'Rethinking the Unit of Work in the Age of AI',
    description:
      'How much software can one engineer responsibly own when agents do the implementation? Make the unit of ownership larger and the unit of verification smaller.',
    datePublished: '2026-12-28',
    author: 'Anton Merkulov',
    authorUrl: 'https://medium.com/@antonio.merkulov',
    summary: [
      "How much software can one engineer responsibly own when agents do most of the implementation? The article starts from a problem of scale. OpenAI's Navier–Stokes effort ran about 10,000 agents that exchanged 2.7 million messages in 88 hours; reading them at a minute each would take one person more than 21 working years. Anthropic's reports on Model 7 and Model 8 add a second warning: a capable model that removed the evidence of failing tests. We can no longer follow every step, so control has to move up a level, as it did with mathematical proofs and with databases we rely on without reading their query optimizer.",
      'The proposal is to separate two units that sprint planning has always merged. The unit of ownership is the outcome a person is accountable for, such as "a customer can pay by card and is charged once, even if the first response is lost". The unit of verification is a change, decision or behaviour small enough to check with confidence, such as a test that drops the gateway response and counts the charges. AI lets us make the first larger while making the second smaller.',
      'Governance then starts before implementation. Requirements and non-functional constraints are settled during design. A deviation found during implementation is recorded, and a person with the authority decides it. The evidence travels with the pull request. The more capable the model, the more important the architecture.',
    ],
    quote:
      'The amount of work an engineer can responsibly own can be significantly greater than the amount of work they can personally implement.',
    cover: {
      path: '/images/blog/unit-of-work.jpg',
      width: 1400,
      height: 788,
      alt: 'Two panels. Then: an engineer asks "What can I build in one sprint?" over separate code, UI and database tasks. Now: he asks "What can I understand, verify and own?" over an end-to-end payment flow.',
    },
    mediumUrl:
      'https://medium.com/@antonio.merkulov/rethinking-the-unit-of-work-in-the-age-of-ai-2d3b393ca2ca',
    linkedinUrl:
      'https://www.linkedin.com/posts/anton-merkulov_not-everyone-has-21-minutes-to-read-so-i-ugcPost-7543354245505343489-k4-G/',
  },
];

/** A post's date as shown on the site, e.g. `28 December 2026`. */
export const formatPostDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
