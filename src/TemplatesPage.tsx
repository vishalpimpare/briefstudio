import { useState } from 'react';
import { templates } from '../shared/templates.mjs';
import type { Brief } from './types';
import { Icon } from './Icons';

export function TemplatesPage({ onUse, hidden }: { onUse: (brief: Brief) => void; hidden: string[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const matches = templates.filter(t => !hidden.includes(t.id) &&
    (category === 'all' || t.category === category) &&
    (t.label + ' ' + t.summary).toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="collection-page">
    <div className="eyebrow">PLANNING RESOURCES</div>
    <h1>Template library</h1>
    <p className="muted">Choose a starting point, then adjust the brief to fit your customer.</p>
    <div className="library-filters">
      <label className="field">Search templates<input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name or purpose"/></label>
      <label className="field">Category<select value={category} onChange={e => setCategory(e.target.value)}>
        <option value="all">All categories</option><option value="product">Product</option>
        <option value="analytics">Analytics</option><option value="operations">Operations</option>
      </select></label>
    </div>
    <div className="template-grid">{matches.map(t => <article className="template-card" key={t.id}>
      <div className="template-top"><span className="template-icon"><Icon name={t.category === 'analytics' ? 'graph' : t.category === 'operations' ? 'refine' : 'layers'}/></span>
        <span className="category-tag">{t.category}</span></div>
      <h2>{t.label}</h2><p>{t.summary}</p>
      <div className="template-meta"><Icon name="clock" size={15}/> {t.brief.timeline} · {t.milestones.length} phases</div>
      <button className="secondary" onClick={() => onUse({ ...t.brief })}>Use template <Icon name="arrow" size={16}/></button>
    </article>)}</div>
    {!matches.length && <div className="empty">No templates match your selection.</div>}
  </section>;
}
