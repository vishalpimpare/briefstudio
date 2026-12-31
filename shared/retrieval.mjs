// Small, deterministic lexical retrieval for the browser and Node server.
export const referenceNotes = [
  { id: 'onboarding-guide', title: 'Onboarding delivery guide', text: 'For customer onboarding portals, map the steps a new customer takes before building forms. Agree which documents are required and how progress is shown. Pilot with a small customer group and record completion issues.' },
  { id: 'analytics-guide', title: 'Analytics reporting guide', text: 'For revenue analytics dashboards and service reporting, agree metric definitions and reporting periods with the business owner. Check source data availability before building charts. Reconcile sample totals against the source report before release.' },
  { id: 'inventory-guide', title: 'Inventory workflow guide', text: 'For inventory updates, map stock receipts, issues and adjustments with warehouse operators. Confirm how the existing inventory system records changes. Pilot discrepancy handling with sample stock movements.' },
  { id: 'support-guide', title: 'Support desk guide', text: 'For customer support tickets, agree request categories, ownership and closure states. Build the ticket list and assignment flow first. Pilot email requests with support agents and record handoff delays.' },
  { id: 'booking-guide', title: 'Appointment booking guide', text: 'For appointment booking, confirm slot duration, availability and cancellation rules with the owner. Start with one location. Test sample bookings and cancellations during the pilot.' },
  { id: 'learning-guide', title: 'Learning portal guide', text: 'For a learning portal, map the pilot course and define lesson completion. Build lesson browsing and progress tracking. Ask a small learner group to complete a sample lesson and record feedback.' }
];

const stop = new Set('the and for with from that this into your will can are our a an to of in on by is it as be or before after portal guide'.split(' '));
function terms(text) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) || [])
    .map(word => {
      if (word.length > 4 && word.endsWith('ies')) return word.slice(0, -3) + 'y';
      return word.length > 4 && word.endsWith('s') ? word.slice(0, -1) : word;
    })
    .filter(word => word.length >= 3 && !stop.has(word));
}

function chunks(text) {
  const words = text.trim().split(/\s+/);
  const result = [];
  for (let start = 0; start < words.length; start += 75) {
    result.push(words.slice(start, start + 90).join(' '));
    if (start + 90 >= words.length) break;
  }
  return result;
}

export function retrieveReferences(brief, custom = []) {
  const query = new Set(terms([brief.title, brief.description, brief.audience].join(' ')));
  const candidates = [...referenceNotes, ...custom].flatMap(doc =>
    chunks(doc.text).map((text, index) => {
      const titleTerms = new Set(terms(doc.title));
      const bodyTerms = new Set(terms(text));
      let score = 0;
      for (const term of query) score += (titleTerms.has(term) ? 2 : 0) + (bodyTerms.has(term) ? 1 : 0);
      const matchedTerms = [...query].filter(term => titleTerms.has(term) || bodyTerms.has(term));
      return { documentId: doc.id, title: doc.title, text, chunk: index + 1, score, matchedTerms };
    }));
  const counts = new Map();
  return candidates.filter(item => item.score >= 3)
    .sort((a, b) => b.score - a.score || (a.documentId < b.documentId ? -1 : a.documentId > b.documentId ? 1 : 0) || a.chunk - b.chunk)
    .filter(item => {
      const count = counts.get(item.documentId) || 0;
      if (count >= 2) return false;
      counts.set(item.documentId, count + 1);
      return true;
    }).slice(0, 3).map((item, index) => ({ ...item, id: 'S' + (index + 1) }));
}
