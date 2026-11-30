// Boss 11/30: sport logos for King of the Jungle — Boss's own images (originals in art-source/logo-*-original.png).
// NBA + NFL league logos; college = the championship trophies (CBB Final Four trophy, CFB playoff trophy).
export function SportMark({ sport, size = 40 }: { sport: string; size?: number }) {
  return <img className="sport-mark" src={`art/logo-${sport.toLowerCase()}.webp`} alt={sport} title={sport} style={{ height: size, width: 'auto' }} />;
}
