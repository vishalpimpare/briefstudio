import { Annotation, StateGraph, START, END } from '@langchain/langgraph';
import { deliveryDetails } from './delivery.mjs';
import { findTemplate } from './templates.mjs';
import { retrieveReferences } from './retrieval.mjs';

export const guides = {
  product: ['Map the user journey', 'Build the core experience', 'Pilot and measure adoption'],
  analytics: ['Define metrics and data sources', 'Build the reporting layer', 'Validate and share insights'],
  operations: ['Map the current process', 'Implement the workflow', 'Pilot with operators'],
  general: ['Clarify scope and success criteria', 'Build the first release', 'Review with stakeholders']
};

const demoSteps = {
  product: [
    { tasks: ['Map the main user journey for the target audience', 'Agree on the first release scope'], outcome: 'The owner approves a documented user journey.' },
    { tasks: ['Build the core screens for the agreed journey', 'Connect the screens to the required data'], outcome: 'The core journey can be completed in a pilot.' },
    { tasks: ['Invite a small pilot group', 'Record feedback and prioritize fixes'], outcome: 'Pilot feedback and next actions are documented.' }
  ],
  analytics: [
    { tasks: ['Agree on metric definitions', 'Identify the source for each metric'], outcome: 'The team approves a metric dictionary.' },
    { tasks: ['Prepare the reporting dataset', 'Build the core charts and filters'], outcome: 'The dashboard displays the agreed metrics.' },
    { tasks: ['Compare results with source data', 'Collect feedback from analysts'], outcome: 'Metric checks and feedback are documented.' }
  ],
  operations: [
    { tasks: ['Document the current process', 'Identify handoffs and recurring delays'], outcome: 'Operators approve the proposed process map.' },
    { tasks: ['Implement the main workflow steps', 'Review exceptions with operators'], outcome: 'The workflow can handle a pilot scenario.' },
    { tasks: ['Run a pilot with operators', 'Record discrepancies and follow-up actions'], outcome: 'Pilot findings and owners are documented.' }
  ],
  general: [
    { tasks: ['Review the brief with the owner', 'Define the first release scope'], outcome: 'The owner approves the scope and success criteria.' },
    { tasks: ['Implement the agreed core features', 'Review the work against the scope'], outcome: 'The core features are ready for a pilot review.' },
    { tasks: ['Collect stakeholder feedback', 'Record outcomes and next steps'], outcome: 'Feedback and next actions are documented.' }
  ]
};

function categoryFor(brief) {
  const signals = {
    operations: [/\binventory\b/i, /\boperations?\b/i, /\bprocess(?:es)?\b/i, /\bworkflows?\b/i, /\bwarehouse\b/i],
    analytics: [/\banalytics\b/i, /\breport(?:s|ing)?\b/i, /\bmetrics?\b/i, /\bdashboards?\b/i],
    product: [/\bportals?\b/i, /\bapps?\b/i, /\bcustomers?\b/i, /\bproducts?\b/i, /\bonboarding\b/i]
  };
  let best = 'general';
  let bestScore = 0;
  for (const [category, patterns] of Object.entries(signals)) {
    const score = patterns.reduce((total, pattern) => total +
      (pattern.test(brief.title) ? 3 : 0) + (pattern.test(brief.description) ? 1 : 0), 0);
    if (score > bestScore) {
      best = category;
      bestScore = score;
    }
  }
  return best;
}

function demoDraft(brief, category) {
  const template = findTemplate(brief.templateId);
  return {
    title: brief.title,
    summary: 'A delivery plan for ' + brief.title + ', focused on ' + brief.audience + '. ' +
      brief.description + ' Timeline: ' + brief.timeline + '.' +
      (brief.constraints ? ' Constraints: ' + brief.constraints + '.' : ''),
    milestones: template ? template.milestones.map(item => ({ ...item, outcome: '' })) : guides[category].map((title, index) => ({
      title, tasks: demoSteps[category][index].tasks, outcome: ''
    })),
    risks: ['Scope may exceed the available timeline. Confirm priorities before implementation.']
  };
}

function review(plan, sources = []) {
  const issues = [];
  if (!plan.title.trim() || !plan.summary.trim()) issues.push('Add a title and summary.');
  if (plan.milestones.length !== 3) issues.push('Provide exactly three milestones.');
  plan.milestones.forEach((item, index) => {
    if (!item.title.trim() || item.tasks.filter(task => task.trim()).length < 2)
      issues.push('Add a title and two tasks to milestone ' + (index + 1) + '.');
    if (!item.outcome.trim()) issues.push('Add an outcome to milestone ' + (index + 1) + '.');
  });
  if (!plan.risks.some(risk => risk.trim())) issues.push('Add at least one risk.');
  const sourceIds = new Set(sources.map(source => source.id));
  const planText = [
    plan.title,
    plan.summary,
    ...plan.milestones.flatMap(item => [item.title, ...item.tasks, item.outcome]),
    ...plan.risks
  ].join(' ');
  const unknownCitations = [...new Set(
    [...planText.matchAll(/\[(S\d+)\]/g)].map(match => match[1]).filter(id => !sourceIds.has(id))
  )];
  if (unknownCitations.length) {
    issues.push('Replace source citations that were not retrieved: ' +
      unknownCitations.map(id => '[' + id + ']').join(', ') + '.');
  }
  return issues;
}

function event(state, name, detail, extra = {}) {
  return { ...extra, trace: [...state.trace, { name, detail }] };
}

const State = Annotation.Root({
  brief: Annotation(), mode: Annotation(), category: Annotation(), plan: Annotation(),
  issues: Annotation(), revisions: Annotation(), trace: Annotation(), sources: Annotation()
});

// The server supplies modelPlan for live runs. The Pages demo uses the same graph locally.
export async function runPlanningWorkflow(brief, mode = 'demo', modelPlan, documents = []) {
  const workflow = new StateGraph(State)
    .addNode('understand', state => {
      const category = findTemplate(state.brief.templateId)?.category || categoryFor(state.brief);
      return event(state, 'Understand', 'Classified the brief as ' + category + '.', { category });
    })
    .addNode('retrieve', state => {
      const sources = retrieveReferences(state.brief, documents);
      return event(state, 'Retrieve', sources.length
        ? 'Found ' + sources.length + ' relevant reference excerpts.' : 'No matching references found.', { sources });
    })
    .addNode('draft', async state => {
      const plan = state.mode === 'live'
        ? await modelPlan(state.brief, state.category, null, [], state.sources)
        : demoDraft(state.brief, state.category);
      if (state.mode === 'demo' && state.sources.length) {
        const source = state.sources[0];
        plan.milestones[0].tasks = [...plan.milestones[0].tasks, 'Review ' + source.title + ' [' + source.id + '] with the owner.'];
      }
      return event(state, 'Draft', 'Created a first delivery plan.', { plan });
    })
    .addNode('review', state => {
      const issues = review(state.plan, state.sources);
      return event(state, 'Review', issues.length ? issues.join(' ') : 'All plan and citation checks passed.', { issues });
    })
    .addNode('refine', async state => {
      const plan = state.mode === 'live'
        ? await modelPlan(state.brief, state.category, state.plan, state.issues, state.sources)
        : { ...state.plan, milestones: state.plan.milestones.map((item, index) => ({
          ...item, outcome: findTemplate(state.brief.templateId)?.milestones[index].outcome || demoSteps[state.category][index].outcome
        })) };
      return event(state, 'Refine', 'Revised the plan using review feedback.', {
        plan, revisions: state.revisions + 1
      });
    })
    .addNode('deliver', state => event(state, 'Deliver',
      state.issues.length ? 'Plan delivered with review notes.' : 'Plan is ready for human review.'))
    .addEdge(START, 'understand')
    .addEdge('understand', 'retrieve')
    .addEdge('retrieve', 'draft')
    .addEdge('draft', 'review')
    .addConditionalEdges('review', state =>
      state.issues.length && state.revisions < 1 ? 'refine' : 'deliver',
    { refine: 'refine', deliver: 'deliver' })
    .addEdge('refine', 'review')
    .addEdge('deliver', END)
    .compile();

  const result = await workflow.invoke({ brief, mode, trace: [], issues: [], revisions: 0, sources: [] }, { recursionLimit: 12 });
  return {
    plan: result.plan, trace: result.trace, issues: result.issues,
    category: result.category, mode: result.mode, sources: result.sources,
    delivery: deliveryDetails(brief, result.plan)
  };
}
