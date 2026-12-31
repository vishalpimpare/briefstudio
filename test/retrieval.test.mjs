import test from 'node:test';
import assert from 'node:assert/strict';
import { retrieveReferences } from '../shared/retrieval.mjs';
import { runPlanningWorkflow } from '../shared/planning.mjs';

const brief = {
  title: 'Orchard irrigation scheduling',
  description: 'Plan orchard irrigation scheduling for growers using soil moisture readings.',
  audience: 'Growers', timeline: '4 weeks', constraints: ''
};
const documents = [{
  id: 'custom-orchard', title: 'Orchard irrigation rules',
  text: 'Orchard irrigation scheduling must account for soil moisture readings. Growers review the weekly irrigation schedule before watering.'
}];

function makePlan(summary) {
  return {
    title: 'Orchard delivery plan', summary,
    milestones: [1, 2, 3].map(n => ({
      title: 'Phase ' + n,
      tasks: ['Review readings', 'Confirm schedule'],
      outcome: 'Growers approve the schedule.'
    })),
    risks: ['Readings may be incomplete.']
  };
}

test('retrieval ranks relevant custom excerpts and labels sources', () => {
  const sources = retrieveReferences(brief, documents);
  assert.equal(sources[0].documentId, 'custom-orchard');
  assert.equal(sources[0].id, 'S1');
  assert.match(sources[0].text, /soil moisture/);
  assert.deepEqual(sources, retrieveReferences(brief, documents));
});

test('plural words ending in ies match singular words in a custom note', () => {
  const policyBrief = {
    title: 'Delivery policies',
    description: 'Review the delivery policies.',
    audience: ''
  };
  const policyNotes = [{
    id: 'delivery-policy',
    title: 'Delivery policy',
    text: 'Confirm delivery policy details before approving an order.'
  }];

  const sources = retrieveReferences(policyBrief, policyNotes);

  assert.equal(sources[0].documentId, 'delivery-policy');
  assert.ok(sources[0].matchedTerms.includes('policy'));
});

test('unrelated briefs can return no references', () => {
  assert.deepEqual(retrieveReferences(brief), []);
});

test('generic portal wording does not retrieve an unrelated learning guide', () => {
  const onboarding = {
    title: 'Customer onboarding portals',
    description: 'Create self-service portals where new customers can complete onboarding, upload documents, and track progress.',
    audience: 'New customers'
  };
  const sources = retrieveReferences(onboarding);
  assert.ok(sources.some(source => source.documentId === 'onboarding-guide'));
  assert.ok(sources.every(source => source.documentId !== 'learning-guide'));
});

test('demo includes retrieved evidence and a retrieval trace', async () => {
  const result = await runPlanningWorkflow(brief, 'demo', undefined, documents);
  assert.equal(result.sources[0].documentId, 'custom-orchard');
  assert.ok(result.trace.some(step => step.name === 'Retrieve'));
  assert.ok(result.plan.milestones[0].tasks.some(task => task.includes('[S1]')));
});

test('live drafting and refinement receive the same retrieved excerpts', async () => {
  const calls = [];
  const model = async (_brief, _category, previous, _issues, sources) => {
    calls.push(sources);
    return {
      title: 'Orchard plan', summary: 'Pilot irrigation scheduling.',
      milestones: [1, 2, 3].map(n => ({
        title: 'Phase ' + n, tasks: ['Review readings', 'Confirm schedule'],
        outcome: previous ? 'Growers approve the schedule.' : ''
      })),
      risks: ['Readings may be incomplete.']
    };
  };
  const result = await runPlanningWorkflow(brief, 'live', model, documents);
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0], calls[1]);
  assert.deepEqual(result.issues, []);
});

test('live review refines citations that do not match retrieved source IDs', async () => {
  const calls = [];
  const model = async (_brief, _category, previous, issues, sources) => {
    calls.push({ previous, issues, sources });
    return makePlan(previous
      ? 'Pilot irrigation scheduling with source [S1].'
      : 'Pilot irrigation scheduling with source [S9].');
  };
  const result = await runPlanningWorkflow(brief, 'live', model, documents);
  assert.equal(calls.length, 2);
  assert.match(calls[1].issues[0], /\[S9\]/);
  assert.match(result.plan.summary, /\[S1\]/);
  assert.deepEqual(result.issues, []);
});

test('a citation still missing after refinement remains in review issues', async () => {
  const model = async () => makePlan('Pilot irrigation scheduling with source [S9].');
  const result = await runPlanningWorkflow(brief, 'live', model, documents);
  assert.ok(result.issues.some(issue => issue.includes('[S9]')));
  assert.ok(result.trace.some(step => step.name === 'Review' && step.detail.includes('[S9]')));
});
