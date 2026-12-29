export type CitationPart = {
  text: string;
  sourceId: string | null;
};

export function splitSourceCitations(text: string, validIds: ReadonlySet<string>): CitationPart[];
