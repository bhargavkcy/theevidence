/**
 * The minimum every client needs to show a space: its name, accent colour and writing prompt.
 * Values match the web app's richer SECTIONS table (apps/web/src/features/evidence/lib/sections.ts);
 * native screens read this one so the two never drift on the essentials.
 */

import { SECTION_IDS, type SectionId } from './post';

export interface SectionMeta {
  readonly id: SectionId;
  readonly name: string;
  /** Accent colour, used only at small sizes (Paper & Ink). */
  readonly color: string;
  /** The question shown in an empty composer. Second person, warm, short. */
  readonly prompt: string;
}

export const SECTION_META: Readonly<Record<SectionId, SectionMeta>> = {
  kind: {
    id: 'kind',
    name: 'Kind Words',
    color: '#E2915B',
    prompt: 'What nice thing did someone say?',
  },
  wins: { id: 'wins', name: 'My Wins', color: '#CFA248', prompt: 'What did you do?' },
  through: {
    id: 'through',
    name: 'I Got Through It',
    color: '#6A9BC9',
    prompt: 'What hard thing did you get through?',
  },
  loved: {
    id: 'loved',
    name: 'My People',
    color: '#D9788A',
    prompt: 'When did someone show they love you?',
  },
  humans: { id: 'humans', name: 'Good Humans', color: '#5E9F88', prompt: 'Who was kind to you?' },
  ideas: { id: 'ideas', name: 'My Ideas', color: '#8C80D0', prompt: 'Got an idea? Drop it here…' },
  joys: {
    id: 'joys',
    name: 'Happy Little Things',
    color: '#9DB35E',
    prompt: 'What made you smile today?',
  },
};

/** Spaces in display order. */
export const SECTION_LIST: readonly SectionMeta[] = SECTION_IDS.map((id) => SECTION_META[id]);
