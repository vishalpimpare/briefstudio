import type { Brief, Mode, RunResult } from './types';

export const browserDemo = import.meta.env.VITE_BROWSER_DEMO === 'true';

export async function getConfig(): Promise<{ liveEnabled: boolean }> {
  if (browserDemo) return { liveEnabled: false };
  const response = await fetch('/api/config');
  if (!response.ok) throw new Error('Could not load workspace settings.');
  return response.json();
}

export async function generatePlan(brief: Brief, mode: Mode): Promise<RunResult> {
  if (browserDemo) {
    if (mode !== 'demo') throw new Error('Live mode requires the local server.');
    const { runPlanningWorkflow } = await import('../shared/planning.mjs');
    return runPlanningWorkflow(brief);
  }
  const response = await fetch('/api/run', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ brief, mode })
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
    '## Risks', '', ...plan.risks.map(risk => '- ' + risk), ''
  ].join('\n');
  const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'briefstudio-plan.md';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
