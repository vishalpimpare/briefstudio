import type { Brief, RunResult, Mode, ReferenceDocument } from '../src/types';
export const guides: Record<string, string[]>;
export function runPlanningWorkflow(brief: Brief, mode?: Mode, modelPlan?: unknown, documents?: ReferenceDocument[]): Promise<RunResult>;
