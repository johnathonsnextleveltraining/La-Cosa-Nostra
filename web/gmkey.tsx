// Boss 12/9: KEY button next to the Get Money bookie picture — tap it and it tells you what every symbol means.
import { useState } from 'react';
import { KitchenAppliances } from './kitchen.tsx';

const img = (src: string) => <img src={src} alt="" />;
const ROWS: { icon: any; name: string; means: string }[] = [
  { icon: img('art/den-lion-gold.webp'), name: 'Gold lion', means: 'Apex Predator (King of the Jungle). Bet this team.' },
  { icon: img('art/icon-bone.webp'), name: 'Dog bone', means: 'Worst team at home gets fed to the road team. Bet the team with the bone.' },
  { icon: img('art/icon-steak.webp'), name: 'Steak', means: 'Kitchen Oven team on the road. Bet its first half.' },
  { icon: img('art/icon-icepick.webp'), name: 'Ice pick', means: 'Kitchen Freezer team on the road. Bet the team with the ice pick (home side) in the first half.' },
  { icon: <span className="gk-emoji">👑</span>, name: 'Gold crown + BOSS', means: 'Your ticket is on this side.' },
  { icon: <span className="gk-emoji gk-silver">👑</span>, name: 'Silver crown', means: 'The crew group making the most money on this card.' },
  { icon: <span className="gk-faces">{img('art/jail-hova.webp')}{img('art/jail-nino-diesel.webp')}</span>, name: 'Mugshots', means: 'Which analysts are on that side. Tap an analyst up top to see all their picks.' },
  { icon: <b className="gk-up">▲</b>, name: 'Green arrow / green row', means: 'That bet is winning right now.' },
  { icon: <b className="gk-down">▼</b>, name: 'Red arrow / red row', means: 'That bet is losing right now.' },
  { icon: <span className="gk-live">● LIVE</span>, name: 'LIVE', means: 'Game in progress, score updates every 5 minutes. Gold border = a live game you have a ticket on.' },
  { icon: <span className="rk">#23</span>, name: 'Yellow number', means: 'College Top 25 ranking.' },
  { icon: <span className="gk-res"><b className="green">✓</b><b className="red">✕</b><b>∞</b></span>, name: '✓ ✕ ∞', means: 'Cashed, lost, push.' },
  { icon: <span className="gk-emoji">🔒</span>, name: 'Crew Locks tile', means: "Every analyst's locks together: record and money." },
  { icon: <span className="gk-emoji">👑</span>, name: 'King of the Jungle tile', means: 'Predator & Prey plays: record and money.' },
  { icon: img('art/menu-dogpound.webp'), name: 'Dog Pound tile', means: "Hova's underdog plays: record and money." },
  { icon: <span className="gk-emoji">📋</span>, name: 'Shortlist tile', means: "Hova's stacked plays (the ones to stick with): record and money." },
  { icon: <KitchenAppliances size={22} />, name: 'Kitchen tile', means: 'First-half and totals plays from Cooking in the Kitchen.' },
];

export default function GmKey() {
  const [open, setOpen] = useState(false);
  return <>
    <button className="gk-btn" onClick={() => setOpen(true)} aria-label="What the symbols mean">KEY</button>
    {open && <div className="modal-backdrop" onClick={() => setOpen(false)}>
      <div className="modal gk-modal" role="dialog" aria-label="Get Money key" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={() => setOpen(false)} aria-label="Close">✕</button>
        <span className="eyebrow">GET MONEY</span>
        <h2>What the symbols mean</h2>
        <div className="gk-list">{ROWS.map(r => <div key={r.name} className="gk-row"><span className="gk-icon">{r.icon}</span><div><b>{r.name}</b><p>{r.means}</p></div></div>)}</div>
      </div>
    </div>}
  </>;
}
