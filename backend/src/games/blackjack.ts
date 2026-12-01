// Blackjack with configurable rules for house edge
export interface BlackjackRules {
  decks: number;
  blackjackPayout: number;
  dealerHitsSoft17: boolean;
  doubleAfterSplit: boolean;
}

const defaultRules: BlackjackRules = { decks: 6, blackjackPayout: 1.2, dealerHitsSoft17: true, doubleAfterSplit: false };

const suits = ['H','D','C','S'];
const ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

function createShoe(decks: number) {
  const shoe: string[] = [];
  for (let d = 0; d < decks; d++) for (const s of suits) for (const r of ranks) shoe.push(r + s);
  for (let i = shoe.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [shoe[i], shoe[j]] = [shoe[j], shoe[i]]; }
  return shoe;
}

function handValue(hand: string[]) {
  let value = 0, aces = 0;
  for (const card of hand) {
    const rank = card.slice(0, -1);
    if (rank === 'A') { aces++; value += 11; }
    else if (['J','Q','K'].includes(rank)) value += 10;
    else value += parseInt(rank, 10);
  }
  while (value > 21 && aces > 0) { value -= 10; aces--; }
  return { value, soft: aces > 0 && value <= 21 };
}

export function playBlackjack(bet: number, rules: BlackjackRules = defaultRules) {
  const shoe = createShoe(rules.decks);
  const player = [shoe.pop()!, shoe.pop()!];
  const dealer = [shoe.pop()!, shoe.pop()!];
  let pVal = handValue(player);
  const dVal = handValue(dealer);
  const playerBJ = pVal.value === 21 && player.length === 2;
  const dealerBJ = dVal.value === 21 && dealer.length === 2;
  if (playerBJ && !dealerBJ) return { result: 'blackjack', payout: bet * rules.blackjackPayout, player, dealer };
  if (dealerBJ && !playerBJ) return { result: 'dealer_blackjack', payout: 0, player, dealer };
  if (playerBJ && dealerBJ) return { result: 'push', payout: bet, player, dealer };
  while (pVal.value < 17) { player.push(shoe.pop()!); pVal = handValue(player); }
  let dealerPlay = handValue(dealer);
  while (dealerPlay.value < 17 || (rules.dealerHitsSoft17 && dealerPlay.soft && dealerPlay.value === 17)) { dealer.push(shoe.pop()!); dealerPlay = handValue(dealer); }
  if (pVal.value > 21) return { result: 'bust', payout: 0, player, dealer };
  if (dealerPlay.value > 21 || pVal.value > dealerPlay.value) return { result: 'win', payout: bet * 2, player, dealer };
  if (pVal.value === dealerPlay.value) return { result: 'push', payout: bet, player, dealer };
  return { result: 'lose', payout: 0, player, dealer };
}
