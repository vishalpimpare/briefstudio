import { useState } from 'react';
import { templates } from '../shared/templates.mjs';
import { Icon } from './Icons';
import type { Brief, SavedRun } from './types';

export function RolePortal({ role, hidden, setHidden, history, onUse, onOpen, onLibrary }: {
  role: 'admin' | 'client'; hidden: string[]; setHidden: (ids: string[]) => void;
  history: SavedRun[]; onUse: (brief: Brief) => void; onOpen: (run: SavedRun) => void; onLibrary: () => void;
}) {
  const [entered, setEntered] = useState(false);
  const admin = role === 'admin';
  if (!entered) return <section className="portal-entry panel">
    <div className="portal-symbol"><Icon name={admin ? 'graph' : 'studio'} size={28}/></div>
    <div className="eyebrow">DEMO PORTAL</div>
    <h1>{admin ? 'Admin demo login' : 'Client demo login'}</h1>
    <p>{admin ? 'Explore workspace settings and manage which templates appear in the library.' :
      'Explore available planning templates and reopen plans saved in this browser.'}</p>
    <button className="primary" onClick={() => setEntered(true)}>Enter {role} demo <Icon name="arrow" size={17}/></button>
    <small>Preview only. No account or password is required. This view does not provide access controls.</small>
  </section>;
  return <section className="collection-page">
    <div className="portal-heading"><div><div className="eyebrow">DEMO PORTAL</div>
      <h1>{admin ? 'Admin workspace' : 'Client workspace'}</h1></div>
      <button className="secondary" onClick={() => setEntered(false)}>Leave demo</button></div>
    {admin ? <>
      <p className="muted">Choose which templates appear in this browser’s library. Changes are stored locally.</p>
      <div className="portal-stats"><div><strong>{templates.length - hidden.length}</strong><span>Visible templates</span></div>
        <div><strong>{history.length}</strong><span>Saved runs</span></div></div>
      <div className="settings-list">{templates.map(t => <label key={t.id}>
        <span><strong>{t.label}</strong><small>{t.category}</small></span>
        <input type="checkbox" checked={!hidden.includes(t.id)} onChange={e => setHidden(e.target.checked ?
          hidden.filter(id => id !== t.id) : [...hidden, t.id])}/>
      </label>)}</div>
      <button className="secondary" onClick={() => setHidden([])}>Restore all templates</button>
    </> : <>
      <p className="muted">Start a customer plan from an available template or reopen a local run.</p>
      <button className="primary" onClick={onLibrary}>Browse templates <Icon name="arrow" size={17}/></button>
      <div className="settings-list">{templates.filter(t => !hidden.includes(t.id)).map(t =>
        <button key={t.id} onClick={() => onUse({ ...t.brief })}><span><strong>{t.label}</strong><small>{t.summary}</small></span><Icon name="arrow" size={17}/></button>)}</div>
      <h2 className="portal-subtitle">Recent plans</h2>
      {history.length ? <div className="history-list">{history.slice(0, 5).map(run =>
        <button key={run.id} onClick={() => onOpen(run)}><span><strong>{run.brief.title}</strong>
          <small>{new Date(run.date).toLocaleString()}</small></span><Icon name="arrow" size={17}/></button>)}</div> :
        <div className="empty">Generate a plan in the studio to see it here.</div>}
    </>}
  </section>;
}
