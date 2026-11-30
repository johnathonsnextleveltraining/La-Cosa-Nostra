// Boss 11/30: sport marks for King of the Jungle. Original drawings (no league logos):
// NBA = basketball, NFL = football, college = a trophy topped with the ball (CBB basketball, CFB football).
const G = '#d4ac55';
const Ball = ({ cx = 32, cy = 32, r = 26 }: { cx?: number; cy?: number; r?: number }) => <g fill="none" stroke={G} strokeWidth={r / 9}>
  <circle cx={cx} cy={cy} r={r} />
  <path d={`M${cx - r} ${cy}H${cx + r}M${cx} ${cy - r}V${cy + r}`} />
  <path d={`M${cx - r * .7} ${cy - r * .72}C${cx - r * .2} ${cy - r * .3} ${cx - r * .2} ${cy + r * .3} ${cx - r * .7} ${cy + r * .72}M${cx + r * .7} ${cy - r * .72}C${cx + r * .2} ${cy - r * .3} ${cx + r * .2} ${cy + r * .3} ${cx + r * .7} ${cy + r * .72}`} />
</g>;
const Foot = ({ cx = 32, cy = 32, w = 30, h = 17 }: { cx?: number; cy?: number; w?: number; h?: number }) => <g transform={`rotate(-30 ${cx} ${cy})`}>
  <ellipse cx={cx} cy={cy} rx={w} ry={h} fill={G} />
  <path d={`M${cx - w * .45} ${cy}H${cx + w * .45}`} stroke="#12151a" strokeWidth={h / 6} strokeLinecap="round" />
  {[-.3, -.1, .1, .3].map(k => <path key={k} d={`M${cx + w * k} ${cy - h * .28}V${cy + h * .28}`} stroke="#12151a" strokeWidth={h / 7} strokeLinecap="round" />)}
</g>;
const Cup = () => <g fill={G}>
  <path d="M18 30h28c0 13-6 21-14 21s-14-8-14-21z" />
  <path d="M18 33c-7 0-9 3-9 6 0 4 4 7 10 7" fill="none" stroke={G} strokeWidth="3" />
  <path d="M46 33c7 0 9 3 9 6 0 4-4 7-10 7" fill="none" stroke={G} strokeWidth="3" />
  <rect x="29" y="50" width="6" height="6" /><rect x="21" y="56" width="22" height="6" rx="1.5" />
</g>;
export function SportMark({ sport, size = 34 }: { sport: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={sport}>
    <title>{sport}</title>
    {sport === 'NBA' && <Ball />}
    {sport === 'NFL' && <Foot />}
    {sport === 'CBB' && <><Cup /><Ball cx={32} cy={15} r={12} /></>}
    {sport === 'CFB' && <><Cup /><Foot cx={32} cy={17} w={15} h={8.5} /></>}
  </svg>;
}
