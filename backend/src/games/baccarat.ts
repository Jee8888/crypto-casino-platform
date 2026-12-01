// Baccarat engine - standard edges
const ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

function cardValue(card: string): number {
  const rank = card.slice(0, -1);
  if (['10','J','Q','K'].includes(rank)) return 0;
  if (rank === 'A') return 1;
  return parseInt(rank, 10);
}

function handTotal(hand: string[]): number {
  return hand.reduce((sum, c) => sum + cardValue(c), 0) % 10;
}

function createShoe() {
  const shoe: string[] = [];
  const suits = ['H','D','C','S'];
  for (let d = 0; d < 8; d++) for (const s of suits) for (const r of ranks) shoe.push(r + s);
  for (let i = shoe.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [shoe[i], shoe[j]] = [shoe[j], shoe[i]]; }
  return shoe;
}

export function playBaccarat(bet: number, side: 'banker' | 'player' | 'tie') {
  const shoe = createShoe();
  const player = [shoe.pop()!, shoe.pop()!];
  const banker = [shoe.pop()!, shoe.pop()!];
  let pTotal = handTotal(player);
  let bTotal = handTotal(banker);
  if (pTotal <= 5) player.push(shoe.pop()!);
  if (bTotal <= 5) banker.push(shoe.pop()!);
  pTotal = handTotal(player);
  bTotal = handTotal(banker);
  let result: 'player' | 'banker' | 'tie' = pTotal > bTotal ? 'player' : bTotal > pTotal ? 'banker' : 'tie';
  let payout = 0;
  if (side === result) {
    if (side === 'banker') payout = bet * 1.95;
    else if (side === 'player') payout = bet * 2;
    else payout = bet * 9;
  } else if (result === 'tie' && side !== 'tie') payout = bet;
  return { result, payout: Math.floor(payout * 100) / 100, player, banker, playerTotal: pTotal, bankerTotal: bTotal, edgeNote: side === 'tie' ? '~14.36% edge' : side === 'banker' ? '~1.06% edge' : '~1.24% edge' };
}
