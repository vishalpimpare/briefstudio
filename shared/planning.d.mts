import type { Brief, RunResult, Mode } from '../src/types';
export const guides: Record<string, string[]>;
export function runPlanningWorkflow(brief: Brief, mode?: Mode): Promise<RunResult>;
