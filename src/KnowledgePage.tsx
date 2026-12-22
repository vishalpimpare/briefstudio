import { useState } from 'react';
import type { FormEvent } from 'react';
import { referenceNotes } from '../shared/retrieval.mjs';
import type { ReferenceDocument } from './types';
import { Icon } from './Icons';

export function KnowledgePage({ documents, onChange }: {
  documents: ReferenceDocument[]; onChange: (docs: ReferenceDocument[]) => void;
}) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');
  async function readFile(file?: File) {
    if (!file) return;
    if (!/\.(txt|md)$/i.test(file.name) || file.size > 24000) {
      setMessage('Choose a .txt or .md file of up to 6,000 characters.');
      return;
    }
    try {
      const content = await file.text();
      if (content.length > 6000) { setMessage('Reference text must be at most 6,000 characters.'); return; }
      setText(content); setTitle(file.name.replace(/\.(txt|md)$/i, '').slice(0, 100));
      setMessage('File loaded. Review the text before saving.');
    } catch { setMessage('Could not read this file.'); }
  }
  function add(e: FormEvent) {
    e.preventDefault();
    if (documents.length >= 5) { setMessage('Remove a custom reference before adding another.'); return; }
    if (title.trim().length < 3 || text.trim().length < 20) { setMessage('Add a title and at least 20 characters of text.'); return; }
    onChange([...documents, { id: 'custom-' + crypto.randomUUID(), title: title.trim(), text: text.trim() }]);
    setTitle(''); setText(''); setMessage('Reference saved in this browser.');
  }
  const matches = (doc: ReferenceDocument) => (doc.title + ' ' + doc.text).toLowerCase().includes(query.toLowerCase().trim());
  return <section className="collection-page knowledge-page">
    <div className="eyebrow">RETRIEVAL AUGMENTED GENERATION</div>
    <h1>Knowledge library</h1>
    <p className="muted">Add planning notes. Relevant excerpts are retrieved when you generate a plan.</p>
    <div className="knowledge-grid">
      <section className="panel">
        <h2>Add a reference</h2>
        <p className="muted">Paste notes or load a text or Markdown file. Up to five custom references are saved in this browser.</p>
        <form onSubmit={add}>
          <label className="field">Reference title<input required minLength={3} maxLength={100} value={title} onChange={e => setTitle(e.target.value)}/></label>
          <label className="field">Load a file <span className="optional">optional</span>
            <input type="file" accept=".txt,.md,text/plain,text/markdown" onChange={e => { void readFile(e.target.files?.[0]); e.target.value = ''; }}/></label>
          <label className="field">Reference text<textarea required minLength={20} maxLength={6000} rows={8} value={text} onChange={e => setText(e.target.value)}/></label>
          <button className="primary" disabled={documents.length >= 5}>Save reference <Icon name="arrow" size={16}/></button>
          {message && <p role="status" className="muted">{message}</p>}
        </form>
        <p className="knowledge-note">In live mode, matching excerpts are sent to the model provider. Avoid adding private customer data.</p>
      </section>
      <section className="panel">
        <h2>Available references</h2>
        <label className="field">Search references<input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search notes"/></label>
        <div className="reference-list">{[...documents, ...referenceNotes].filter(matches).map(doc =>
          <article className="reference-card" key={doc.id}>
            <div className="reference-heading"><strong>{doc.title}</strong><span className="category-tag">{documents.some(d => d.id === doc.id) ? 'Custom' : 'Built in'}</span></div>
            <details><summary>Read reference</summary><p>{doc.text}</p></details>
            {documents.some(d => d.id === doc.id) && <button className="text-button" onClick={() => {
              onChange(documents.filter(d => d.id !== doc.id)); setMessage('Reference removed.');
            }}>Remove</button>}
          </article>)}</div>
        {![...documents, ...referenceNotes].some(matches) && <p className="muted">No matching references.</p>}
      </section>
    </div>
  </section>;
}
