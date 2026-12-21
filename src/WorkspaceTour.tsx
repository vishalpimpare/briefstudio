import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icons';

const steps = [
  { title: 'Welcome to BriefStudio', icon: 'studio', text: 'Turn a customer brief into a delivery plan with milestones, responsibilities and a review checklist.' },
  { title: 'Start with a template', icon: 'layers', text: 'Browse the template library for a starting point. Search or filter by category, then select Use template.' },
  { title: 'Describe the work', icon: 'file', text: 'In the planning studio, add the audience, timeline, team size and constraints. Generate a plan when you are ready.' },
  { title: 'Review and revisit', icon: 'history', text: 'Review the schedule and assumptions, export the plan, or reopen a saved run from history. The portals offer separate demo entry views.' }
];

export function hasSeenTour() {
  try { return localStorage.getItem('briefstudio-tour-v1') === 'done'; } catch { return false; }
}

export function WorkspaceTour({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  function finish() {
    try { localStorage.setItem('briefstudio-tour-v1', 'done'); } catch { /* Storage may be unavailable. */ }
    onClose();
  }
  const current = steps[step];
  return <dialog ref={dialog} className="tour-dialog" aria-labelledby="tour-title" onCancel={e => { e.preventDefault(); finish(); }}>
    <div className="tour-header"><span className="eyebrow">WORKSPACE TOUR</span>
      <button className="tour-skip" onClick={finish}>Skip tour</button></div>
    <div className="tour-icon"><Icon name={current.icon} size={26}/></div>
    <div className="tour-progress" aria-label={'Step ' + (step + 1) + ' of ' + steps.length}>
      {steps.map((_, i) => <span key={i} className={i <= step ? 'filled' : ''}/>)}
    </div>
    <h2 id="tour-title">{current.title}</h2><p>{current.text}</p>
    <div className="tour-actions"><span>{step + 1} of {steps.length}</span>
      <div>{step > 0 && <button className="secondary" onClick={() => setStep(step - 1)}>Back</button>}
        <button className="primary" onClick={() => step === steps.length - 1 ? finish() : setStep(step + 1)}>
          {step === steps.length - 1 ? 'Finish tour' : 'Next'} <Icon name="arrow" size={16}/>
        </button></div></div>
  </dialog>;
}
