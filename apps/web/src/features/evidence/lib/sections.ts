import type { SectionId } from './types';

export interface Flair {
  id: string;
  label: string;
}

export interface Section {
  id: SectionId;
  /** Sidebar group. */
  group: 'me' | 'people' | 'life';
  name: string;
  short: string;
  /** The untrue voice this space answers. */
  voice: string;
  tagline: string;
  color: string;
  /** Darker shade for text on white (AA). */
  ink: string;
  layout: 'feed' | 'wall' | 'people';
  prompt: string;
  empty: string;
  relive: string;
  closing: [string, string];
  flairs: Flair[];
}

export const GROUPS: { id: Section['group']; label: string }[] = [
  { id: 'me', label: 'About me' },
  { id: 'people', label: 'My people' },
  { id: 'life', label: 'My life' },
];

/* Copy rule: a 10-year-old should understand every word. Second person. Warm. Short. */
export const SECTIONS: Section[] = [
  {
    id: 'kind',
    group: 'me',
    name: 'Kind Words',
    short: 'Kind Words',
    voice: '“Nobody thinks I’m good.”',
    tagline: 'Nice things people said about you. They meant it.',
    color: '#E2915B',
    ink: '#A85A2A',
    layout: 'feed',
    prompt: 'What nice thing did someone say?',
    empty: 'A thank-you text. A good review. Something your boss said. Save it here.',
    relive: 'Read them again',
    closing: ['They meant every word.', 'You’re allowed to believe them.'],
    flairs: [
      { id: 'thank-you', label: 'Thank you' },
      { id: 'i-helped', label: 'I helped someone' },
      { id: 'nice-words', label: 'Nice words' },
      { id: 'proud', label: 'Proud of you' },
      { id: 'shout-out', label: 'Shout-outs' },
      { id: 'review', label: 'Reviews' },
      { id: 'card', label: 'Cards & notes' },
    ],
  },
  {
    id: 'wins',
    group: 'me',
    name: 'My Wins',
    short: 'Wins',
    voice: '“I never do anything right.”',
    tagline: 'Things you did. Big ones and little ones.',
    color: '#CFA248',
    ink: '#8A6516',
    layout: 'wall',
    prompt: 'What did you do?',
    empty: 'Got the job? Made your bed? Both count. Put them on your wall.',
    relive: 'Show my wins',
    closing: ['You did all of this.', 'You can do hard things.'],
    flairs: [
      { id: 'big', label: 'Big win' },
      { id: 'little', label: 'Little win' },
      { id: 'work', label: 'Work' },
      { id: 'school', label: 'School' },
      { id: 'money', label: 'Money' },
      { id: 'body', label: 'Body & health' },
      { id: 'first', label: 'First time' },
      { id: 'tried', label: 'I tried anyway' },
    ],
  },
  {
    id: 'through',
    group: 'me',
    name: 'I Got Through It',
    short: 'Got Through It',
    voice: '“I can’t handle this.”',
    tagline: 'Hard days you made it past. You’ve carried more than you remember.',
    color: '#6A9BC9',
    ink: '#3D6C99',
    layout: 'feed',
    prompt: 'What hard thing did you get through?',
    empty: 'A sickness. A loss. A breakup. A bad year. You’re still here — write it down.',
    relive: 'Show me how strong I am',
    closing: ['You got through every one.', 'You don’t have to get through this one alone.'],
    flairs: [
      { id: 'health', label: 'Health' },
      { id: 'loss', label: 'Losing someone' },
      { id: 'heartbreak', label: 'Heartbreak' },
      { id: 'mind', label: 'Mind & feelings' },
      { id: 'habit', label: 'Quit a habit' },
      { id: 'hard-times', label: 'Hard times' },
    ],
  },
  {
    id: 'loved',
    group: 'people',
    name: 'My People',
    short: 'My People',
    voice: '“Nobody loves me.”',
    tagline: 'The ones who love you. For the days you forget.',
    color: '#D9788A',
    ink: '#A84458',
    layout: 'feed',
    prompt: 'When did someone show they love you?',
    empty: 'The “reached home?” texts. The day they stayed. Keep them for the days you forget.',
    relive: 'Remind me of us',
    closing: ['You are loved.', 'Here’s some of the proof.'],
    flairs: [
      { id: 'partner', label: 'Partner' },
      { id: 'family', label: 'Family' },
      { id: 'friends', label: 'Friends' },
      { id: 'kids', label: 'Kids' },
      { id: 'pets', label: 'Pets' },
      { id: 'showed-up', label: 'They showed up' },
      { id: 'sweet', label: 'Sweet texts' },
      { id: 'making-up', label: 'Making up' },
    ],
  },
  {
    id: 'humans',
    group: 'people',
    name: 'Good Humans',
    short: 'Good Humans',
    voice: '“People are terrible.”',
    tagline: 'People who were kind to you along the way.',
    color: '#5E9F88',
    ink: '#3B735F',
    layout: 'people',
    prompt: 'Who was kind to you?',
    empty: 'A teacher. A nurse. A stranger at the bus stop. Remember them here.',
    relive: 'See them again',
    closing: ['You weren’t as alone as it felt.', 'Good people found you.'],
    flairs: [
      { id: 'teacher', label: 'Teacher' },
      { id: 'mentor', label: 'Mentor' },
      { id: 'coworker', label: 'Coworker' },
      { id: 'stranger', label: 'Kind stranger' },
      { id: 'helper', label: 'Doctor & helper' },
      { id: 'online', label: 'Online friend' },
    ],
  },
  {
    id: 'ideas',
    group: 'life',
    name: 'My Ideas',
    short: 'Ideas',
    voice: '“My mind is empty.”',
    tagline: 'Thoughts worth keeping. Write them fast, before they fly away.',
    color: '#8C80D0',
    ink: '#5E50A8',
    layout: 'feed',
    prompt: 'Got an idea? Drop it here…',
    empty:
      'Business ideas, things to make, questions you keep thinking about. Post them like tweets.',
    relive: 'Shuffle my ideas',
    closing: ['Your mind is a good place.', 'It’ll spark again.'],
    flairs: [
      { id: 'business', label: 'Business' },
      { id: 'make', label: 'Things to make' },
      { id: 'write', label: 'Things to write' },
      { id: 'life', label: 'Life ideas' },
      { id: 'question', label: 'Questions' },
      { id: 'random', label: 'Random thoughts' },
    ],
  },
  {
    id: 'joys',
    group: 'life',
    name: 'Happy Little Things',
    short: 'Happy Things',
    voice: '“Nothing good ever happens.”',
    tagline: 'Small moments that made you smile.',
    color: '#9DB35E',
    ink: '#5E7430',
    layout: 'wall',
    prompt: 'What made you smile today?',
    empty: 'A sunset. Chai in the rain. A baby waving at you. Little things are big things.',
    relive: 'Show me happy things',
    closing: ['Good things keep happening,', 'even on days you can’t see them.'],
    flairs: [
      { id: 'laugh', label: 'Made me laugh' },
      { id: 'pretty', label: 'Pretty sights' },
      { id: 'food', label: 'Good food' },
      { id: 'cozy', label: 'Cozy moments' },
      { id: 'fun', label: 'Fun days' },
      { id: 'luck', label: 'Little luck' },
    ],
  },
];

export function sectionById(id: SectionId): Section {
  const section = SECTIONS.find((s) => s.id === id);
  // SECTIONS lists every SectionId; reaching this means the two were edited out of step.
  if (!section) throw new Error(`Unknown section: ${id}`);
  return section;
}
export const flairOf = (section: SectionId, flair: string | null) =>
  flair ? sectionById(section).flairs.find((f) => f.id === flair) : undefined;

export const HEART_COLORS = [
  { id: 'rose', label: 'Rose', color: '#D9788A' },
  { id: 'apricot', label: 'Apricot', color: '#E2915B' },
  { id: 'lavender', label: 'Lavender', color: '#8C80D0' },
  { id: 'sky', label: 'Sky', color: '#6A9BC9' },
  { id: 'sage', label: 'Sage', color: '#5E9F88' },
  { id: 'ink', label: 'Ink', color: '#2B2926' },
];

export interface Mood {
  id: string;
  label: string;
  line: string;
  sub: string;
  sections?: SectionId[];
  weights: Record<string, number>;
  favoriteBoost?: number;
  /** Ask a gentle safety question before replaying (e.g. after a fight). */
  safety?: { question: string; sub: string };
}

/** Home check-in. Weights key by section id or `section:flair`. */
export const MOODS: Mood[] = [
  {
    id: 'failing',
    label: 'Like I’m failing',
    line: 'Failing at one thing doesn’t make you a failure.',
    sub: 'Here’s what else is true.',
    weights: { wins: 3, through: 3 },
  },
  {
    id: 'alone',
    label: 'Alone',
    line: 'You are more loved than it feels right now.',
    sub: 'Here are some of the people who show it.',
    weights: { loved: 3, humans: 3, kind: 2 },
  },
  {
    id: 'scared',
    label: 'Scared I can’t handle it',
    line: 'You have handled hard things before.',
    sub: 'Here they are.',
    weights: { through: 4, 'wins:first': 2 },
  },
  {
    id: 'notenough',
    label: 'Not good enough',
    line: 'Here’s what other people see in you.',
    sub: 'You can let their words in.',
    weights: { kind: 4, humans: 2 },
  },
  {
    id: 'tired',
    label: 'Just tired',
    line: 'Rest. Just watch.',
    sub: 'You don’t have to do anything.',
    weights: { joys: 3, loved: 2 },
    favoriteBoost: 2,
  },
];

/** My People check-in. */
export const US_MOODS: Mood[] = [
  {
    id: 'fight',
    label: 'We had a fight',
    line: 'Even people who love each other fight.',
    sub: 'Here’s what else is true.',
    sections: ['loved'],
    weights: { 'loved:making-up': 3, 'loved:showed-up': 3, 'loved:sweet': 2 },
    favoriteBoost: 2,
    safety: {
      question: 'Did this fight leave you scared, or feeling small?',
      sub: 'There’s no wrong answer. This just helps us show the right thing.',
    },
  },
  {
    id: 'miss',
    label: 'I miss them',
    line: 'Here’s who you’re missing.',
    sub: 'Love doesn’t end, even when they’re far.',
    sections: ['loved'],
    weights: { 'loved:sweet': 2, 'loved:family': 2 },
  },
  {
    id: 'remember',
    label: 'I just want to remember',
    line: 'Let’s remember.',
    sub: '',
    sections: ['loved'],
    weights: {},
    favoriteBoost: 2,
  },
];

/** v0.2 → v0.3 space/flair mapping (keeps people's real data). */
export const V2_MAP: Record<string, (flair: string | null) => [SectionId, string | null]> = {
  wins: (f) =>
    f === 'kind-words'
      ? ['kind', 'nice-words']
      : f === 'thank-you'
        ? ['kind', 'thank-you']
        : f === 'helped'
          ? ['kind', 'thank-you']
          : f === 'courage'
            ? ['through', null]
            : f === 'growth'
              ? ['wins', 'first']
              : ['wins', 'little'],
  us: (f) => [
    'loved',
    f === 'our-days'
      ? 'sweet'
      : f === 'sweet' ||
          f === 'partner' ||
          f === 'family' ||
          f === 'friends' ||
          f === 'showed-up' ||
          f === 'making-up'
        ? f
        : null,
  ],
  achievements: (f) => [
    'wins',
    f === 'career'
      ? 'work'
      : f === 'education' || f === 'certificate'
        ? 'school'
        : f === 'personal-best'
          ? 'body'
          : f === 'money'
            ? 'money'
            : 'big',
  ],
  people: (f) => [
    'humans',
    f === 'colleague' ? 'coworker' : f === 'friend' || f === 'client' ? 'online' : f,
  ],
  ideas: (f) => [
    'ideas',
    f === 'product' ? 'make' : f === 'writing' ? 'write' : f === 'shower' ? 'random' : f,
  ],
};
