import type { RunResult } from './types';

export function DeliveryDetails({ delivery }: { delivery: NonNullable<RunResult['delivery']> }) {
  return <section className="delivery-details" aria-label="Detailed delivery plan">
    <div className="section-title"><h3>Delivery schedule</h3><span>Planning estimate</span></div>
    <p className="muted">Use this as a starting allocation. Confirm effort with the team before promising dates.</p>
    <div className="capacity-strip">
      <div><small>WORKING DAYS</small><strong>{delivery.workingDays ?? 'To confirm'}</strong></div>
      <div><small>AVAILABLE PERSON DAYS</small><strong>{delivery.capacity ?? 'To confirm'}</strong></div>
    </div>
    <div className="phase-list">{delivery.phases.map((phase, i) => <article className="phase-card" key={i}>
      <div className="phase-top"><span className="number">{String(i + 1).padStart(2, '0')}</span>
        <div><h4>{phase.name}</h4><small>{phase.window}{phase.allocation !== null ? ' · ~' + phase.allocation + ' person days allocated' : ''}</small></div>
      </div>
      <dl><dt>Owner</dt><dd>{phase.owner}</dd><dt>Dependency</dt><dd>{phase.dependency}</dd>
        <dt>Acceptance</dt><dd>{phase.acceptance}</dd></dl>
    </article>)}</div>
    <details className="detail-disclosure"><summary>Assumptions and next steps</summary>
      <h4>Assumptions</h4><ul>{delivery.assumptions.map((item, i) => <li key={i}>{item}</li>)}</ul>
      <h4>Customer next steps</h4><ol>{delivery.nextSteps.map((item, i) => <li key={i}>{item}</li>)}</ol>
    </details>
  </section>;
}
