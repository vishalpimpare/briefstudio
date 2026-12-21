import test from 'node:test';
import assert from 'node:assert/strict';
import { templates } from '../shared/templates.mjs';
import { runPlanningWorkflow } from '../shared/planning.mjs';
import { deliveryDetails } from '../shared/delivery.mjs';

for (const template of templates) {
  test(template.id + ' produces a reviewed plan with allocated capacity', async () => {
    const result = await runPlanningWorkflow(template.brief);
    assert.deepEqual(result.issues, []);
    assert.equal(result.plan.milestones.length, 3);
    assert.equal(result.plan.milestones[0].title, template.milestones[0].title);
    assert.equal(result.delivery.phases.reduce((sum, phase) => sum + phase.allocation, 0), result.delivery.capacity);
    assert.ok(result.trace.some(step => step.name === 'Refine'));
  });
}

test('weeks and team size determine the planning capacity', async () => {
  const result = await runPlanningWorkflow({ ...templates[0].brief, timeline: '6 weeks', teamSize: 2 });
  assert.equal(result.delivery.workingDays, 30);
  assert.equal(result.delivery.capacity, 48);
});

test('unclear timelines require confirmation', async () => {
  const result = await runPlanningWorkflow({ ...templates[0].brief, timeline: 'By summer' });
  assert.equal(result.delivery.workingDays, null);
  assert.equal(result.delivery.capacity, null);
  assert.ok(result.delivery.risks.some(risk => risk.includes('timeline')));
});

test('short timelines and speed priorities flag tradeoffs', () => {
  const plan = { milestones: templates[0].milestones, risks: [] };
  const delivery = deliveryDetails({ ...templates[0].brief, timeline: '3 days', priority: 'speed' }, plan);
  assert.ok(delivery.risks.some(risk => risk.includes('short')));
  assert.ok(delivery.risks.some(risk => risk.includes('fast release')));
});
