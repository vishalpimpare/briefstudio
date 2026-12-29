// Split plan text into plain text and citations that point to retrieved sources.
export function splitSourceCitations(text, validIds) {
  return text.split(/(\[S\d+\])/g).map(part => {
    const match = part.match(/^\[(S\d+)\]$/);
    const sourceId = match && validIds.has(match[1]) ? match[1] : null;
    return { text: part, sourceId };
  });
}
