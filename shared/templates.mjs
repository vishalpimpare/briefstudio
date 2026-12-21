const phase = (title, tasks, outcome) => ({ title, tasks, outcome });
const template = (id, label, category, summary, brief, milestones) => ({
  id, label, category, summary,
  brief: { ...brief, templateId: id, teamSize: 2, priority: 'balanced' },
  milestones
});

export const templates = [
  template('onboarding', 'Customer onboarding', 'product', 'Guide new customers through a first time setup.', {
    title: 'Customer onboarding portal', description: 'Create a self-service portal where new customers can complete onboarding, upload documents, and track progress.',
    audience: 'New customers', timeline: '6 weeks', constraints: 'Small team of two developers'
  }, [
    phase('Define the onboarding journey', ['Map the required customer steps', 'Agree on document and completion requirements'], 'The owner approves the journey and required fields.'),
    phase('Build the self-service flow', ['Build the form and progress view', 'Connect document uploads to the application record'], 'A sample customer can complete the flow in a review environment.'),
    phase('Pilot and refine', ['Walk through the flow with a small pilot group', 'Record completion issues and prioritize fixes'], 'Pilot feedback and the release checklist are reviewed.')
  ]),
  template('revenue', 'Revenue analytics', 'analytics', 'Bring monthly revenue metrics into a reviewable dashboard.', {
    title: 'Revenue analytics dashboard', description: 'Build a dashboard that brings monthly revenue metrics and trend reporting into one view for the finance team.',
    audience: 'Finance analysts', timeline: '4 weeks', constraints: 'Use existing reporting data'
  }, [
    phase('Agree on metrics', ['Define revenue and reporting periods with finance', 'Map each metric to its source dataset'], 'Finance approves the metric definitions and sample records.'),
    phase('Build the reporting view', ['Prepare monthly aggregates from the existing data', 'Add trend charts and period filters'], 'The dashboard displays agreed metrics for a sample month.'),
    phase('Reconcile results', ['Compare totals with the source report', 'Record discrepancies and analyst feedback'], 'Sample totals reconcile or have documented explanations.')
  ]),
  template('inventory', 'Inventory workflow', 'operations', 'Track stock updates and review discrepancies.', {
    title: 'Inventory update workflow', description: 'Improve the inventory process so warehouse operators can record stock changes and review daily discrepancies.',
    audience: 'Warehouse operators', timeline: '8 weeks', constraints: 'Keep the current inventory system'
  }, [
    phase('Map stock movements', ['Document receipt, issue and adjustment steps', 'Agree how discrepancies are currently resolved'], 'Operators approve the process map and exception list.'),
    phase('Implement stock updates', ['Add a stock change entry form', 'Connect updates to the existing inventory records'], 'A sample stock change appears in the inventory record.'),
    phase('Run an operator pilot', ['Review sample adjustments with operators', 'Document discrepancies and follow-up actions'], 'Pilot results and unresolved discrepancies have owners.')
  ]),
  template('support', 'Support desk', 'operations', 'Organize incoming customer requests and handoffs.', {
    title: 'Customer support desk', description: 'Create a support workflow for agents to log customer requests, assign owners, and track resolution.',
    audience: 'Support agents', timeline: '5 weeks', constraints: 'Start with email requests'
  }, [
    phase('Define ticket flow', ['Map request categories and ownership', 'Agree on response and closure states'], 'Support leads approve the ticket lifecycle.'),
    phase('Build the ticket workspace', ['Create ticket list and detail views', 'Add assignment and status updates'], 'An agent can assign and resolve a sample ticket.'),
    phase('Pilot with agents', ['Run sample requests through the queue', 'Review handoff delays and feedback'], 'The team has a prioritized list of pilot findings.')
  ]),
  template('booking', 'Appointment booking', 'product', 'Let customers choose and manage appointments.', {
    title: 'Appointment booking app', description: 'Let customers see available appointment slots, book a visit, and view their booking details.',
    audience: 'Customers', timeline: '6 weeks', constraints: 'Start with one location'
  }, [
    phase('Define booking rules', ['Map the booking and cancellation journey', 'Agree on slot duration and availability rules'], 'The owner approves booking rules for one location.'),
    phase('Build booking screens', ['Show available slots and a booking form', 'Store bookings and display confirmation details'], 'A sample customer can book an available slot.'),
    phase('Review the pilot', ['Walk through booking and cancellation cases', 'Record usability issues for the next release'], 'The team reviews pilot results and outstanding issues.')
  ]),
  template('learning', 'Learning portal', 'product', 'Help learners find lessons and track progress.', {
    title: 'Learning portal', description: 'Build a portal where learners can browse a course, open lessons, and track completed lessons.',
    audience: 'Learners', timeline: '7 weeks', constraints: 'One pilot course'
  }, [
    phase('Map the learning journey', ['Review the pilot course structure', 'Define how lesson completion is recorded'], 'The course owner approves the lesson map.'),
    phase('Build the course view', ['Create the lesson list and content view', 'Store completion status for each learner'], 'A learner can open and complete a sample lesson.'),
    phase('Review learner feedback', ['Run a pilot with a small learner group', 'Document navigation and progress issues'], 'Pilot feedback and follow-up tasks are documented.')
  ]),
  template('operations', 'Team operations', 'operations', 'Improve a recurring process with clear handoffs.', {
    title: 'Team operations workflow', description: 'Map a recurring team process and create a shared view of tasks, owners, and handoffs.',
    audience: 'Operations team', timeline: '4 weeks', constraints: 'Reuse current tools'
  }, [
    phase('Map the process', ['Document recurring steps and owners', 'Identify delays at handoff points'], 'The team approves the current process map.'),
    phase('Set up the workflow', ['Define task states and handoff rules', 'Create a shared view in the current tool'], 'A sample task can move through the agreed states.'),
    phase('Review the pilot', ['Run one cycle with the team', 'Record delays and improvement actions'], 'Pilot findings have owners and follow-up dates.')
  ]),
  template('reporting', 'Service reporting', 'analytics', 'Summarize service volume and response trends.', {
    title: 'Service reporting dashboard', description: 'Create a dashboard showing weekly service volume and response times from existing records.',
    audience: 'Service managers', timeline: '5 weeks', constraints: 'Use existing service records'
  }, [
    phase('Define reporting measures', ['Agree on volume and response time definitions', 'Check available timestamps in sample records'], 'Managers approve the metric definitions.'),
    phase('Build the report', ['Prepare weekly aggregates', 'Create trend charts and a date filter'], 'The report shows agreed measures for a sample week.'),
    phase('Validate the figures', ['Compare dashboard totals to source records', 'Document missing data and feedback'], 'The team reviews reconciled totals and limitations.')
  ])
];

export function findTemplate(id) {
  return templates.find(item => item.id === id);
}
