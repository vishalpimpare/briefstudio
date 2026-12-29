import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { FormEvent } from 'react';
import { BrandMark, Icon } from './Icons';
import { samples } from './types';
import type { Brief, Mode, RunResult, SavedRun, ReferenceDocument, RetrievedSource } from './types';
import { browserDemo, downloadPlan, generatePlan, getConfig } from './api';
import { DeliveryDetails } from './DeliveryDetails';
import { TemplatesPage } from './TemplatesPage';
import { hasSeenTour, WorkspaceTour } from './WorkspaceTour';
import { RolePortal } from './RolePortal';
import { KnowledgePage } from './KnowledgePage';
import { templates } from '../shared/templates.mjs';
import { splitSourceCitations } from '../shared/citations.mjs';
import './styles.css';

type Page = 'studio' | 'templates' | 'knowledge' | 'history' | 'guide' | 'admin' | 'client';
const nav = [
  { id: 'studio' as const, label: 'Planning studio', icon: 'studio' },
  { id: 'templates' as const, label: 'Template library', icon: 'layers' },
  { id: 'knowledge' as const, label: 'Knowledge library', icon: 'file' },
  { id: 'history' as const, label: 'Run history', icon: 'history' },
  { id: 'guide' as const, label: 'Workflow guide', icon: 'guide' },
  { id: 'admin' as const, label: 'Admin portal', icon: 'graph' },
  { id: 'client' as const, label: 'Client portal', icon: 'studio' }
];
function pageFromAddress(): Page {
  const id = window.location.hash.slice(1);
  return nav.find(item => item.id === id)?.id || 'studio';
}
const stages = [
  { name: 'Understand', icon: 'file', caption: 'Classify brief' },
  { name: 'Retrieve', icon: 'layers', caption: 'Find references' },
  { name: 'Draft', icon: 'spark', caption: 'Create plan' },
  { name: 'Review', icon: 'target', caption: 'Check structure' },
  { name: 'Refine', icon: 'refine', caption: 'Fix gaps if needed' },
  { name: 'Deliver', icon: 'check', caption: 'Return plan' }
];
const storageKey = 'briefstudio-runs-v1';

function readHistory(): SavedRun[] {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(value) ? value.slice(0, 20) : [];
  } catch { return []; }
}

function readHidden(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem('briefstudio-hidden-v1') || '[]');
    return Array.isArray(ids) ? [...new Set(ids.filter((id: string) => templates.some(t => t.id === id)))] : [];
  } catch { return []; }
}

function readDocuments(): ReferenceDocument[] {
  try {
    const value = JSON.parse(localStorage.getItem('briefstudio-documents-v1') || '[]');
    return Array.isArray(value) ? value.filter(d => d && typeof d.id === 'string' &&
      d.id.startsWith('custom-') && typeof d.title === 'string' && d.title.length >= 3 && d.title.length <= 100 &&
      typeof d.text === 'string' && d.text.length >= 20 && d.text.length <= 6000).slice(0, 5) : [];
  } catch { return []; }
}

function Hero({ onNavigate }: { onNavigate: (page: Page) => void }) {
  return <section className="hero">
    <div className="hero-copy">
      <div className="hero-kicker"><span className="pulse"/> AGENT WORKSPACE</div>
      <h1>From brief to delivery plan.</h1>
      <p>Turn a product brief into a structured plan with a review loop.</p>
      <div className="hero-actions">
        <button className="hero-action" onClick={() => onNavigate('templates')}><Icon name="layers" size={16}/> Browse templates <Icon name="arrow" size={15}/></button>
        <button className="hero-action secondary-action" onClick={() => onNavigate('knowledge')}><Icon name="file" size={16}/> Knowledge library</button>
      </div>
    </div>
    <svg className="hero-art" viewBox="0 0 340 160" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="artline" x1="0" y1="0" x2="340" y2="160" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9eafff" stopOpacity=".12"/><stop offset="1" stopColor="#c9f679" stopOpacity=".8"/>
        </linearGradient>
      </defs>
      <g stroke="url(#artline)" strokeWidth="1">
        <path d="M-15 105 88 45l104 60 103-60 65 38M-15 120 88 60l104 60 103-60 65 38M-15 135 88 75l104 60 103-60 65 38M-15 150 88 90l104 60 103-60 65 38M-15 165 88 105l104 60 103-60 65 38"/>
        <path d="m20 85 104 60m-77-75 104 60m-77-76 104 60m-77-76 104 60m-77-76 104 60m-77-76 104 60m-77-76 104 60m-77-76 104 60m-77-76 104 60"/>
        <path d="m125 127 104-60m-78 75 104-60m-77 75 104-60m-77 75 104-60m-77 75 104-60"/>
      </g>
      <g fill="#c6f36b"><circle cx="88" cy="75" r="4"/><circle cx="192" cy="135" r="4"/><circle cx="295" cy="75" r="4"/></g>
      <g stroke="#c6f36b" opacity=".5"><circle cx="88" cy="75" r="9"/><circle cx="192" cy="135" r="9"/><circle cx="295" cy="75" r="9"/></g>
    </svg>
  </section>;
}

function WorkflowStrip() {
  return <section className="workflow-strip" aria-label="Workflow stages">
    <div className="strip-heading"><Icon name="graph" size={17}/><span>Workflow</span><span className="step-count">{stages.length} steps</span></div>
    <div className="stages">{stages.map((stage, index) => <div className="stage-wrap" key={stage.name}>
      <div className="stage">
        <span className={'stage-icon stage-icon-' + index}><Icon name={stage.icon} size={17}/></span>
        <span><strong>{stage.name}</strong><small>{stage.caption}</small></span>
      </div>
      {index < stages.length - 1 && <span className="stage-arrow"><Icon name="arrow" size={15}/></span>}
    </div>)}</div>
  </section>;
}

function BriefForm({ brief, setBrief, mode, setMode, liveEnabled, busy, onRun, hidden }: {
  brief: Brief; setBrief: (b: Brief) => void; mode: Mode; setMode: (m: Mode) => void;
  liveEnabled: boolean; busy: boolean; onRun: (e: FormEvent) => void; hidden: string[];
}) {
  const update = (key: keyof Brief, value: string) => setBrief({
    ...brief, [key]: value, ...((key === 'title' || key === 'description') ? { templateId: undefined } : {})
  });
  return <section className="panel input-panel">
    <div className="panel-heading">
      <div><div className="eyebrow">01 / INPUT</div><h2>Project brief</h2></div>
      <span className="heading-icon"><Icon name="file"/></span>
    </div>
    <p className="panel-intro">Start with a sample or describe your own project.</p>
    <form onSubmit={onRun}>
      <label className="field sample-field">Example briefs
        <span className="select-wrap"><select defaultValue="" onChange={e => {
          if (e.target.value !== '') setBrief({ ...samples[Number(e.target.value)].brief });
          e.target.value = '';
        }}><option value="" disabled>Choose an example</option>
          {samples.map((s, i) => <option key={s.label} value={i}>{s.label}</option>)}
        </select><Icon name="chevron" size={16}/></span>
      </label>
      <div className="field-divider"/>
      <label className="field">Project name
        <input required minLength={3} maxLength={100} value={brief.title} onChange={e => update('title', e.target.value)}/>
      </label>
      <label className="field">Description
        <textarea required minLength={20} maxLength={4000} rows={5} value={brief.description} onChange={e => update('description', e.target.value)}/>
      </label>
      <div className="field-row">
        <label className="field">Audience
          <input required minLength={2} maxLength={100} value={brief.audience} onChange={e => update('audience', e.target.value)}/>
        </label>
        <label className="field">Timeline
          <input required minLength={2} maxLength={80} value={brief.timeline} onChange={e => update('timeline', e.target.value)}/>
        </label>
      </div>
      <label className="field">Constraints <span className="optional">optional</span>
        <input maxLength={500} value={brief.constraints} onChange={e => update('constraints', e.target.value)}/>
      </label>
      <label className="field">Planning template
        <select value={brief.templateId || ''} onChange={e => setBrief({ ...brief, templateId: e.target.value || undefined })}>
          <option value="">Automatic from brief</option>
          {templates.filter(t => !hidden.includes(t.id) || t.id === brief.templateId).map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
        <small className="muted">Choose a template for suggested milestones or let the brief guide the plan.</small>
      </label>
      <div className="field-row">
        <label className="field">Team size
          <input type="number" min={1} max={50} required value={brief.teamSize ?? 2}
            onChange={e => setBrief({ ...brief, teamSize: Number(e.target.value) })}/>
        </label>
        <label className="field">Priority
          <select value={brief.priority || 'balanced'} onChange={e => setBrief({ ...brief, priority: e.target.value as Brief['priority'] })}>
            <option value="balanced">Balanced</option><option value="speed">Speed</option><option value="quality">Quality</option>
          </select>
        </label>
      </div>
      {liveEnabled && <label className="field">Execution mode
        <span className="select-wrap"><select value={mode} onChange={e => setMode(e.target.value as Mode)}>
          <option value="demo">Local demo</option><option value="live">Live LLM (API usage)</option>
        </select><Icon name="chevron" size={16}/></span>
      </label>}
      <button className="primary" disabled={busy} type="submit">
        <Icon name="spark" size={19}/>{busy ? 'Running workflow…' : 'Generate delivery plan'}<Icon name="arrow" size={18}/>
      </button>
      <div className="form-note"><span className="status-dot"/> {mode === 'demo' ? 'Demo mode · no API key needed' : 'Live model · API usage applies'}</div>
    </form>
  </section>;
}

function openSource(sourceId: string) {
  const source = document.getElementById('reference-' + sourceId) as HTMLDetailsElement | null;
  if (!source) return;
  source.open = true;
  source.scrollIntoView({ behavior: 'smooth', block: 'center' });
  source.querySelector('summary')?.focus({ preventScroll: true });
}

function CitationText({ text, sources }: { text: string; sources: RetrievedSource[] }) {
  const validIds = new Set(sources.map(source => source.id));
  return <>{splitSourceCitations(text, validIds).map((part, index) => part.sourceId
    ? <button type="button" className="citation-link" key={index} aria-label={'Open source ' + part.sourceId}
        onClick={() => openSource(part.sourceId!)}>{part.text}</button>
    : <span key={index}>{part.text}</span>)}</>;
}

function ResultPanel({ result, busy, sample }: { result: RunResult | null; busy: boolean; sample: boolean }) {
  const [tab, setTab] = useState<'plan' | 'trace'>('plan');
  const sources = result?.sources || [];
  function jumpTo(section: string) {
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  return <section className="panel result-panel" id="plan-result" aria-live="polite">
    <div className="panel-heading result-heading">
      <div><div className="eyebrow">02 / OUTPUT</div><h2>Delivery plan</h2></div>
      {result && <span className="badge"><span className="status-dot"/>{sample ? 'Sample run' : result.mode === 'demo' ? 'Demo run' : 'Live run'}</span>}
    </div>
    <div className="result-toolbar"><div className="tabs" role="tablist" aria-label="Result views">
      <button role="tab" aria-selected={tab === 'plan'} className={tab === 'plan' ? 'selected' : ''} onClick={() => setTab('plan')}><Icon name="layers" size={16}/> Plan</button>
      <button role="tab" aria-selected={tab === 'trace'} className={tab === 'trace' ? 'selected' : ''} onClick={() => setTab('trace')}><Icon name="graph" size={16}/> Run trace</button>
    </div>{result && <button className="export-button" onClick={() => downloadPlan(result)}><Icon name="file" size={15}/> Export</button>}</div>
    {!result ? <div className="empty">{busy ? 'Preparing your plan…' : 'Generate a plan to see the result here.'}</div> :
      tab === 'plan' ? <div className="result-content">
        <div className="result-jumps" aria-label="Jump to plan section">
          <span>Jump to</span>
          <button onClick={() => jumpTo('plan-overview')}>Overview</button>
          {result.delivery && <button onClick={() => jumpTo('plan-schedule')}>Schedule</button>}
          <button onClick={() => jumpTo('plan-sources')}>References</button>
        </div>
        <div className="plan-summary" id="plan-overview"><div className="mini-label">PROJECT OVERVIEW</div>
          <h3><CitationText text={result.plan.title} sources={sources}/></h3>
          <p><CitationText text={result.plan.summary} sources={sources}/></p>
        </div>
        <div className="section-title"><h3>Milestones</h3><span>{result.plan.milestones.length} stages</span></div>
        <div className="milestones">{result.plan.milestones.map((item, index) =>
          <article className="milestone" key={index}>
            <span className="number">{String(index + 1).padStart(2, '0')}</span>
            <div><h4><CitationText text={item.title} sources={sources}/></h4>
              <ul>{item.tasks.map((task, i) => <li key={i}><CitationText text={task} sources={sources}/></li>)}</ul>
              {item.outcome && <div className="outcome"><Icon name="check" size={14}/><span><CitationText text={item.outcome} sources={sources}/></span></div>}
            </div>
          </article>)}</div>
        <div className="risk-box"><div><Icon name="alert" size={17}/><strong>Risks to watch</strong></div>
          <ul>{(result.delivery?.risks || result.plan.risks).map((risk, i) => <li key={i}><CitationText text={risk} sources={sources}/></li>)}</ul>
        </div>
        <section className="source-panel" id="plan-sources">
          <div className="section-title"><h3>Retrieved references</h3><span>{result.sources?.length || 0} excerpts</span></div>
          {sources.length ? sources.map(source => <details className="reference-card" id={'reference-' + source.id} key={source.id}>
            <summary>[{source.id}] {source.title} · excerpt {source.chunk}</summary>
            {source.matchedTerms?.length ? <div className="match-terms"><span>Matched:</span>{source.matchedTerms.map(term =>
              <span className="match-term" key={term}>{term}</span>)}</div> : null}
            <p>{source.text}</p>
          </details>) : <p className="muted">No matching references were found for this brief.</p>}
        </section>
        {result.delivery && <div id="plan-schedule"><DeliveryDetails delivery={result.delivery}/></div>}
        {result.issues.length > 0 && <div className="error">Review notes: {result.issues.join(' ')}</div>}
      </div> : <div className="result-content">
        <div className="mini-label">EXECUTION HISTORY</div>
        <h3 className="trace-title">Workflow trace</h3>
        <p className="muted">The steps below were recorded during this run.</p>
        <div className="trace-list">{result.trace.map((step, i) => <div className="trace-item" key={i}>
          <span className="number">{String(i + 1).padStart(2, '0')}</span>
          <div><h4>{step.name}</h4><p>{step.detail}</p></div>
        </div>)}</div>
      </div>}
  </section>;
}

function App() {
  const [tourOpen, setTourOpen] = useState(() => !hasSeenTour());
  const [menuOpen, setMenuOpen] = useState(false);
  const [page, setPageState] = useState<Page>(pageFromAddress);
  function setPage(next: Page) {
    setPageState(next);
    setMenuOpen(false);
    if (window.location.hash !== '#' + next) window.location.hash = next;
    window.scrollTo(0, 0);
  }
  const [brief, setBrief] = useState<Brief>({ ...samples[0].brief });
  const [mode, setMode] = useState<Mode>('demo');
  const [liveEnabled, setLiveEnabled] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [sample, setSample] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<SavedRun[]>(readHistory);
  const [hidden, setHiddenState] = useState<string[]>(readHidden);
  const [documents, setDocuments] = useState<ReferenceDocument[]>(readDocuments);
  const historyRef = useRef(history);
  const requestVersion = useRef(0);
  const [removedHistory, setRemovedHistory] = useState<SavedRun[] | null>(null);

  useEffect(() => {
    const syncPage = () => { setPageState(pageFromAddress()); setMenuOpen(false); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', syncPage);
    return () => window.removeEventListener('hashchange', syncPage);
  }, []);

  useEffect(() => {
    let active = true;
    getConfig().then(data => { if (active) setLiveEnabled(data.liveEnabled); }).catch(() => {});
    generatePlan(samples[0].brief, 'demo')
      .then(data => { if (active && requestVersion.current === 0) setResult(data); })
      .catch(e => { if (active && requestVersion.current === 0) setError(e.message); });
    return () => { active = false; };
  }, []);

  function saveHistory(next: SavedRun[]) {
    historyRef.current = next;
    setHistory(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Storage may be unavailable. */ }
  }
  function saveHidden(next: string[]) {
    setHiddenState(next);
    try { localStorage.setItem('briefstudio-hidden-v1', JSON.stringify(next)); } catch { /* Storage may be unavailable. */ }
  }
  function saveDocuments(next: ReferenceDocument[]) {
    setDocuments(next);
    try { localStorage.setItem('briefstudio-documents-v1', JSON.stringify(next)); } catch { setError('Browser storage is unavailable. References will last for this session.'); }
  }
  function useTemplate(selected: Brief) {
    ++requestVersion.current;
    setBrief(selected); setResult(null); setSample(false); setPage('studio'); setError('');
  }
  function openRun(item: SavedRun) {
    ++requestVersion.current;
    setBrief(item.brief); setResult(item.result); setMode(item.result.mode === 'live' && liveEnabled ? 'live' : 'demo');
    setSample(false); setError(''); setPage('studio');
  }
  async function run(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const version = ++requestVersion.current;
    setBusy(true); setError('');
    const submitted = { ...brief };
    try {
      const data = await generatePlan(submitted, mode, documents);
      if (version === requestVersion.current) {
        setResult(data); setSample(false);
        if (window.matchMedia('(max-width: 760px)').matches)
          requestAnimationFrame(() => document.getElementById('plan-result')?.scrollIntoView({ behavior: 'smooth' }));
      }
      setRemovedHistory(null);
      saveHistory([{ id: crypto.randomUUID(), date: new Date().toISOString(), brief: submitted, result: data }, ...historyRef.current].slice(0, 20));
    } catch (err) {
      if (version === requestVersion.current) setError(err instanceof Error ? err.message : 'Could not reach the server.');
    }
    finally { setBusy(false); }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="sidebar-header"><div className="brand"><BrandMark/><div><strong>BriefStudio</strong><small>AI planning workspace</small></div></div>
        <button className="menu-toggle" aria-expanded={menuOpen} aria-controls="workspace-nav" onClick={() => setMenuOpen(!menuOpen)}>
          <Icon name={menuOpen ? 'check' : 'layers'} size={17}/> {menuOpen ? 'Close menu' : 'Menu'}
        </button></div>
      <div className="nav-label">WORKSPACE</div>
      <nav id="workspace-nav" className={menuOpen ? 'menu-open' : ''}>{nav.map(item => <button key={item.id} aria-label={item.label} title={item.label} aria-current={page === item.id ? 'page' : undefined} className={page === item.id ? 'active' : ''}
        onClick={() => setPage(item.id)}><Icon name={item.icon}/><span>{item.label}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="side-divider"/>
        <div className="stack-mark"><Icon name="graph" size={19}/></div>
        <div><strong>LangGraph workflow</strong><small>Planning workspace</small></div>
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar"><div className="crumb">Workspace <span>/</span> <strong>{nav.find(n => n.id === page)?.label}</strong></div>
        <div className="top-actions"><button className="tour-trigger" onClick={() => setTourOpen(true)}><Icon name="guide" size={16}/> Take a tour</button>
          <div className="top-status"><span className="status-dot"/> {browserDemo ? 'Browser demo' : 'Local workspace'}</div></div></header>
      <main>
        {page === 'studio' && <>
          <Hero onNavigate={setPage}/><WorkflowStrip/>
          {error && <div role="alert" className="error">{error}</div>}
          <div className="studio-grid">
            <BriefForm brief={brief} setBrief={setBrief} mode={mode} setMode={setMode} liveEnabled={liveEnabled} busy={busy} onRun={run} hidden={hidden}/>
            <ResultPanel result={result} busy={busy} sample={sample}/>
          </div>
        </>}
        {page === 'templates' && <TemplatesPage hidden={hidden} onUse={useTemplate}/>}
        {page === 'knowledge' && <KnowledgePage documents={documents} onChange={saveDocuments}/>}
        {(page === 'admin' || page === 'client') && <RolePortal key={page} role={page}
          hidden={hidden} setHidden={saveHidden} history={history} onUse={useTemplate}
          onOpen={openRun} onLibrary={() => setPage('templates')}/>}
        {page === 'history' && <section className="panel page-panel">
          <div className="eyebrow">WORKSPACE</div><h1>Run history</h1>
          <p className="muted">Your last 20 generated plans are saved in this browser.</p>
          {removedHistory && <div className="undo-banner" role="status">History cleared.
            <button onClick={() => { saveHistory(removedHistory); setRemovedHistory(null); }}>Undo</button>
            <button className="dismiss" onClick={() => setRemovedHistory(null)} aria-label="Dismiss undo">Dismiss</button>
          </div>}
          {history.length === 0 ? <div className="empty">No saved runs yet. Generate a plan in the studio to get started.</div> :
            <><button className="secondary" onClick={() => { setRemovedHistory(historyRef.current); saveHistory([]); }}><Icon name="trash" size={16}/> Clear history</button>
              <div className="history-list">{history.map(item => <button key={item.id} onClick={() => {
                openRun(item);
              }}><span><strong>{item.brief.title}</strong><small>{new Date(item.date).toLocaleString()}</small></span><Icon name="arrow"/></button>)}</div></>}
        </section>}
        {page === 'guide' && <section className="panel page-panel">
          <div className="eyebrow">WORKSPACE</div><h1>Workflow guide</h1>
          <p className="muted">LangGraph passes the brief through these steps. A review can send the plan back for one revision.</p>
          <div className="trace-list">{stages.map((s, i) => <div className="trace-item" key={s.name}>
            <span className="number">{String(i + 1).padStart(2, '0')}</span><div><h4>{s.name}</h4>
              <p>{['Classify the brief into a planning category.', 'Find relevant excerpts from the knowledge library.', 'Create milestones and tasks using the selected mode.',
                'Check for three milestones, tasks, outcomes and risks.', 'Fill gaps when the review finds issues. The workflow retries once.',
                'Return the plan and recorded steps for human review.'][i]}</p></div>
          </div>)}</div>
          <button className="secondary" onClick={() => setPage('studio')}>Back to studio <Icon name="arrow" size={16}/></button>
        </section>}
      </main>
    </div>
    {tourOpen && <WorkspaceTour onClose={() => setTourOpen(false)}/>}
  </div>;
}

createRoot(document.getElementById('root')!).render(<App/>);
