import type { ReferenceDocument, RetrievedSource, Brief } from '../src/types';
export const referenceNotes: ReferenceDocument[];
export function retrieveReferences(brief: Brief, custom?: ReferenceDocument[]): RetrievedSource[];
