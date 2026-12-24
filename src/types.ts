export type Brief = {
  title: string;
  description: string;
  audience: string;
  timeline: string;
  constraints: string;
  teamSize?: number;
  priority?: 'balanced' | 'speed' | 'quality';
  templateId?: string;
};
export type Mode = 'demo' | 'live';
export type ReferenceDocument = { id: string; title: string; text: string };
export type RetrievedSource = ReferenceDocument & { documentId: string; chunk: number; score: number; matchedTerms: string[] };
export type RunResult = {
  plan: {
    title: string;
    summary: string;
    milestones: { title: string; tasks: string[]; outcome: string }[];
    risks: string[];
  };
  trace: { name: string; detail: string }[];
  issues: string[];
  category: string;
  mode: Mode;
  sources?: RetrievedSource[];
  delivery?: {
    workingDays: number | null;
    capacity: number | null;
    phases: {
      name: string; window: string; allocation: number | null; owner: string;
      dependency: string; acceptance: string; actions: string[];
    }[];
    assumptions: string[];
    risks: string[];
    nextSteps: string[];
  };
};
export type SavedRun = { id: string; date: string; brief: Brief; result: RunResult };

export const samples: { label: string; brief: Brief }[] = [
  {
    label: 'Customer onboarding',
    brief: {
      title: 'Customer onboarding portal',
      description: 'Create a self-service portal where new customers can complete onboarding, upload documents, and track their progress.',
      audience: 'New customers',
      timeline: '6 weeks',
      constraints: 'Small team of two developers'
    }
  },
  {
    label: 'Analytics dashboard',
    brief: {
      title: 'Revenue analytics dashboard',
      description: 'Build a dashboard that brings monthly revenue metrics and trend reporting into one view for the finance team.',
      audience: 'Finance analysts',
      timeline: '4 weeks',
      constraints: 'Use existing reporting data'
    }
  },
  {
    label: 'Inventory workflow',
    brief: {
      title: 'Inventory update workflow',
      description: 'Improve the inventory process so warehouse operators can record stock changes and review daily discrepancies.',
      audience: 'Warehouse operators',
      timeline: '8 weeks',
      constraints: 'Keep the current inventory system'
    }
  }
];
