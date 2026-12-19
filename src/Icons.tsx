import type { CSSProperties } from 'react';

const paths: Record<string, React.ReactNode> = {
  studio: <><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="14" y="3" width="7" height="12" rx="2"/><rect x="3" y="14" width="8" height="7" rx="2"/><path d="M14 19h7"/></>,
  history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></>,
  guide: <><path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/></>,
  spark: <><path d="m12 2 2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"/><path d="m19 17 .8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z"/></>,
  file: <><path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7M9 17h5"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  refine: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9A7 7 0 0 1 18 6l2 3M4 15l2 3a7 7 0 0 0 12.5-3"/></>,
  arrow: <><path d="M4 12h15M14 7l5 5-5 5"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
  alert: <><path d="m12 3 10 18H2L12 3zM12 9v5M12 17h.01"/></>,
  chevron: <path d="m7 10 5 5 5-5"/>,
  graph: <><rect x="2" y="3" width="6" height="6" rx="1.5"/><rect x="16" y="15" width="6" height="6" rx="1.5"/><path d="M5 9v5a4 4 0 0 0 4 4h7M8 6h7a4 4 0 0 1 4 4v5"/></>,
  play: <path d="m8 4 12 8-12 8z"/>,
  trash: <><path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6"/></>
};

export function Icon({ name, size = 20, style }: { name: string; size?: number; style?: CSSProperties }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>
    {paths[name]}
  </svg>;
}

export function BrandMark() {
  return <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
    <rect width="40" height="40" rx="12" fill="#c6f36b"/>
    <path d="M10 14.5 20 9l10 5.5-10 5.6-10-5.6Zm0 6 10 5.5 10-5.5M10 26.5 20 32l10-5.5"
      fill="none" stroke="#1b2635" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}
