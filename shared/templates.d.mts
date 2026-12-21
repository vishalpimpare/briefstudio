import type { Brief } from '../src/types';
export type ProjectTemplate = {
  id: string; label: string; category: string; summary: string; brief: Brief;
  milestones: { title: string; tasks: string[]; outcome: string }[];
};
export const templates: ProjectTemplate[];
export function findTemplate(id?: string): ProjectTemplate | undefined;
