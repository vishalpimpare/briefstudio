import type { Brief, Mode, RunResult, ReferenceDocument } from './types';

export const browserDemo = import.meta.env.VITE_BROWSER_DEMO === 'true';

export async function getConfig(): Promise<{ liveEnabled: boolean }> {
  if (browserDemo) return { liveEnabled: false };
  const response = await fetch('/api/config');
  if (!response.ok) throw new Error('Could not load workspace settings.');
  return response.json();
}

export async function generatePlan(brief: Brief, mode: Mode, documents: ReferenceDocument[] = []): Promise<RunResult> {
  if (browserDemo) {
    if (mode !== 'demo') throw new Error('Live mode requires the local server.');
    const { runPlanningWorkflow } = await import('../shared/planning.mjs');
    return runPlanningWorkflow(brief, 'demo', undefined, documents);
  }
  const response = await fetch('/api/run', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ brief, mode, documents })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not generate a plan.');
  return data;
}

export function downloadPlan(result: RunResult) {
  const { plan } = result;
  const markdown = [
    '# ' + plan.title, '', plan.summary, '', '## Milestones', '',
    ...plan.milestones.flatMap((item, i) => [
      '### ' + (i + 1) + '. ' + item.title, '',
      ...item.tasks.map(task => '- ' + task), '', 'Outcome: ' + item.outcome, ''
    ]),
    '## Risks', '', ...(result.delivery?.risks || plan.risks).map(risk => '- ' + risk), '',
    ...(result.sources?.length ? ['## Retrieved references', '', ...result.sources.flatMap(source =>
      ['### [' + source.id + '] ' + source.title, '', source.text, ''])] : []),
    ...(result.delivery ? [
      '## Delivery schedule', '',
      ...result.delivery.phases.flatMap(phase => [
        '### ' + phase.name, '', phase.window + ' · ' + phase.owner,
        'Dependency — ' + phase.dependency, 'Acceptance — ' + phase.acceptance, ''
      ]),
      '## Assumptions', '', ...result.delivery.assumptions.map(item => '- ' + item), '',
      '## Next steps', '', ...result.delivery.nextSteps.map(item => '- ' + item)
    ] : [])
  ].join('\n');
  const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'briefstudio-plan.md';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
