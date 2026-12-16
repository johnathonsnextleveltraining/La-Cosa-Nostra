// Boss 12/15 6:53 PM: on Get Money, a 🏀 or 🏈 after CBB / NBA / NFL / CFB
export const SPORT_EMOJI: Record<string, string> = { CBB: '🏀', NBA: '🏀', WNBA: '🏀', NFL: '🏈', CFB: '🏈' };
export const sportE = (s?: string) => s ? s + (SPORT_EMOJI[s] ? ' ' + SPORT_EMOJI[s] : '') : '';
