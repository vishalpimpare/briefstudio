import test from 'node:test';
import assert from 'node:assert/strict';
import { splitSourceCitations } from '../shared/citations.mjs';

test('splits text and marks only citations with retrieved source IDs', () => {
  const parts = splitSourceCitations('Review [S1], then check [S2] and [S9].', new Set(['S1', 'S2']));
  assert.deepEqual(parts, [
    { text: 'Review ', sourceId: null },
    { text: '[S1]', sourceId: 'S1' },
    { text: ', then check ', sourceId: null },
    { text: '[S2]', sourceId: 'S2' },
    { text: ' and ', sourceId: null },
    { text: '[S9]', sourceId: null },
    { text: '.', sourceId: null }
  ]);
});
