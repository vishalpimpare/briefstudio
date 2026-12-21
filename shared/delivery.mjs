// Capacity is a planning assumption, not a prediction of actual effort.
function workingDays(timeline) {
  const match = timeline.match(/^\s*(\d+)\s*(working\s+days?|business\s+days?|days?|weeks?|months?)\s*$/i);
  if (!match) return null;
  const count = Number(match[1]);
  const unit = match[2].toLowerCase();
  const days = count * (unit.startsWith('week') ? 5 : unit.startsWith('month') ? 20 : 1);
  return days >= 1 && days <= 260 ? days : null;
}

export function deliveryDetails(brief, plan) {
  const days = workingDays(brief.timeline);
  const team = Number.isInteger(brief.teamSize) && brief.teamSize >= 1 && brief.teamSize <= 50 ? brief.teamSize : 2;
  const capacity = days ? Math.floor(days * team * 0.8) : null;
  const weights = plan.milestones.length === 3 ? [0.2, 0.55, 0.25] : plan.milestones.map(() => 1 / plan.milestones.length);
  let elapsed = 0;
  let allocated = 0;
  const phases = plan.milestones.map((milestone, index) => {
    const weight = weights[index];
    const start = days ? Math.min(days, elapsed + 1) : null;
    const end = days ? (index === weights.length - 1 ? days : Math.min(days, Math.max(start, elapsed + Math.round(days * weight)))) : null;
    if (end !== null) elapsed = end;
    const allocation = capacity === null ? null : index === weights.length - 1
      ? capacity - allocated : Math.floor(capacity * weight);
    if (allocation !== null) allocated += allocation;
    return {
      name: milestone.title,
      window: days ? (start === end ? 'Day ' + start : 'Days ' + start + '–' + end) : 'Confirm dates',
      allocation,
      owner: ['Project owner and team', 'Delivery team', 'Project owner and pilot users'][index] || 'Delivery team',
      dependency: index === 0 ? 'Confirm scope and available people.' : 'Review the previous milestone before starting.',
      acceptance: milestone.outcome || 'Agree on a measurable outcome with the project owner.',
      actions: milestone.tasks
    };
  });
  const assumptions = [
    (brief.teamSize ? 'Team size supplied as ' : 'Assuming ') + team + ' full-time contributors.',
    'Reserve 20% of capacity for review, rework and unexpected delays.',
    'Dates use working days. A week is five days and a month is approximately twenty.',
    'Confirm estimates and dependencies with the team before committing.'
  ];
  if (!brief.teamSize) assumptions[0] += ' Set the team size to adjust this estimate.';
  if (brief.constraints) assumptions.push('Constraint to confirm with the owner — ' + brief.constraints);
  if (brief.priority === 'quality') assumptions.push('Allow additional review and pilot time if quality needs exceed the reserve.');
  if (brief.priority === 'speed') assumptions.push('Prioritize the smallest usable release and defer optional work.');
  const risks = [...plan.risks];
  if (!days) risks.push('The timeline needs a duration such as 6 weeks or 10 days before dates can be allocated.');
  else if (days < 5) risks.push('The timeline is very short. Reduce scope or allow overlapping work before committing.');
  if (brief.priority === 'speed') risks.push('A fast release may leave nonessential work for a later phase.');
  return {
    workingDays: days, capacity, phases, assumptions, risks,
    nextSteps: [
      'Confirm the first release scope with the customer.',
      'Ask the team to estimate each task and check dependencies.',
      'Agree on acceptance criteria and schedule a review after each milestone.'
    ]
  };
}
