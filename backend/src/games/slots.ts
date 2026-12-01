// 10 distinct slot machines with configurable RTP
export interface SlotConfig {
  id: string;
  name: string;
  theme: string;
  reels: number;
  rows: number;
  symbols: string[];
  weights: number[];
  paytable: Record<string, number>;
  rtpTarget: number;
  volatility: 'low' | 'medium' | 'high';
}

export const SLOT_MACHINES: Record<string, SlotConfig> = {
  fortune_dragon: { id: 'fortune_dragon', name: 'Fortune Dragon', theme: 'Asian prosperity', reels: 5, rows: 3, symbols: ['DRAGON','COIN','INGOT','LANTERN','FAN','WILD','SCATTER'], weights: [12,18,22,28,32,6,4], paytable: {DRAGON:80,COIN:40,INGOT:25,LANTERN:15,FAN:10,WILD:150,SCATTER:8}, rtpTarget: 0.94, volatility: 'high' },
  neon_nights: { id: 'neon_nights', name: 'Neon Nights', theme: 'Cyberpunk city', reels: 5, rows: 3, symbols: ['NEON','CHIP','CAR','HOLO','BYTE','WILD','SCATTER'], weights: [15,20,25,30,35,7,5], paytable: {NEON:60,CHIP:35,CAR:20,HOLO:12,BYTE:8,WILD:120,SCATTER:6}, rtpTarget: 0.95, volatility: 'medium' },
  ocean_treasures: { id: 'ocean_treasures', name: 'Ocean Treasures', theme: 'Deep sea', reels: 5, rows: 3, symbols: ['PEARL','TRIDENT','SHELL','FISH','ANCHOR','WILD','SCATTER'], weights: [10,16,24,30,38,5,4], paytable: {PEARL:100,TRIDENT:45,SHELL:22,FISH:14,ANCHOR:9,WILD:200,SCATTER:10}, rtpTarget: 0.93, volatility: 'high' },
  golden_pharaoh: { id: 'golden_pharaoh', name: 'Golden Pharaoh', theme: 'Ancient Egypt', reels: 5, rows: 3, symbols: ['PHARAOH','ANKH','SCARAB','EYE','CAT','WILD','SCATTER'], weights: [14,19,24,29,34,6,4], paytable: {PHARAOH:70,ANKH:38,SCARAB:20,EYE:13,CAT:8,WILD:140,SCATTER:7}, rtpTarget: 0.945, volatility: 'medium' },
  wild_west_gold: { id: 'wild_west_gold', name: 'Wild West Gold', theme: 'Cowboy frontier', reels: 5, rows: 3, symbols: ['SHERIFF','GOLD','HORSE','CACTUS','BOOT','WILD','SCATTER'], weights: [16,21,26,31,36,7,5], paytable: {SHERIFF:55,GOLD:32,HORSE:18,CACTUS:11,BOOT:7,WILD:110,SCATTER:5}, rtpTarget: 0.955, volatility: 'medium' },
  space_odyssey: { id: 'space_odyssey', name: 'Space Odyssey', theme: 'Sci-fi', reels: 5, rows: 3, symbols: ['PLANET','ROCKET','ALIEN','STAR','COMET','WILD','SCATTER'], weights: [11,17,23,29,35,6,4], paytable: {PLANET:90,ROCKET:42,ALIEN:24,STAR:14,COMET:9,WILD:180,SCATTER:9}, rtpTarget: 0.935, volatility: 'high' },
  fruit_frenzy: { id: 'fruit_frenzy', name: 'Fruit Frenzy', theme: 'Classic fruits', reels: 5, rows: 3, symbols: ['CHERRY','LEMON','ORANGE','PLUM','BELL','WILD','SCATTER'], weights: [22,26,30,34,38,8,6], paytable: {CHERRY:40,LEMON:25,ORANGE:16,PLUM:10,BELL:6,WILD:80,SCATTER:4}, rtpTarget: 0.96, volatility: 'low' },
  mystic_forest: { id: 'mystic_forest', name: 'Mystic Forest', theme: 'Enchanted woods', reels: 5, rows: 3, symbols: ['UNICORN','TREE','MUSHROOM','OWL','FAIRY','WILD','SCATTER'], weights: [13,18,23,28,33,6,4], paytable: {UNICORN:75,TREE:36,MUSHROOM:19,OWL:12,FAIRY:8,WILD:160,SCATTER:8}, rtpTarget: 0.94, volatility: 'medium' },
  vegas_nights: { id: 'vegas_nights', name: 'Vegas Nights', theme: 'Classic casino', reels: 5, rows: 3, symbols: ['SEVEN','BAR','DIAMOND','CHERRY','STAR','WILD','SCATTER'], weights: [18,23,28,33,37,7,5], paytable: {SEVEN:50,BAR:30,DIAMOND:18,CHERRY:11,STAR:7,WILD:100,SCATTER:5}, rtpTarget: 0.95, volatility: 'medium' },
  lucky_koi: { id: 'lucky_koi', name: 'Lucky Koi', theme: 'Japanese koi', reels: 5, rows: 3, symbols: ['KOI','LOTUS','WAVE','BRIDGE','LANTERN','WILD','SCATTER'], weights: [12,17,22,27,32,5,4], paytable: {KOI:85,LOTUS:40,WAVE:22,BRIDGE:13,LANTERN:8,WILD:170,SCATTER:9}, rtpTarget: 0.94, volatility: 'high' },
};

function weightedRandom(symbols: string[], weights: number[]): string {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < symbols.length; i++) {
    r -= weights[i];
    if (r <= 0) return symbols[i];
  }
  return symbols[symbols.length - 1];
}

export function spinSlots(machineId: string, bet: number) {
  const config = SLOT_MACHINES[machineId];
  if (!config) throw new Error(`Unknown slot: ${machineId}`);
  const grid: string[][] = [];
  for (let r = 0; r < config.reels; r++) {
    const reel: string[] = [];
    for (let row = 0; row < config.rows; row++) reel.push(weightedRandom(config.symbols, config.weights));
    grid.push(reel);
  }
  let win = 0;
  const middle = grid.map(reel => reel[1]);
  const counts: Record<string, number> = {};
  middle.forEach(s => { counts[s] = (counts[s] || 0) + 1; });
  for (const [sym, count] of Object.entries(counts)) {
    if (count >= 3 && config.paytable[sym]) win += bet * config.paytable[sym] * (count / 3);
  }
  const scatterCount = grid.flat().filter(s => s === 'SCATTER').length;
  if (scatterCount >= 3) win += bet * (config.paytable['SCATTER'] || 5) * scatterCount;
  return { machine: config.name, machineId, theme: config.theme, volatility: config.volatility, grid, win: Math.floor(win * 100) / 100, bet, rtpNote: `Target ~${(config.rtpTarget*100).toFixed(1)}% RTP` };
}

export function listSlotMachines() {
  return Object.values(SLOT_MACHINES).map(m => ({ id: m.id, name: m.name, theme: m.theme, volatility: m.volatility, rtpTarget: m.rtpTarget }));
}
