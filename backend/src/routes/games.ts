import { FastifyInstance } from 'fastify';
import { ledger } from '../services/ledger';
import { spinSlots, listSlotMachines } from '../games/slots';
import { playBlackjack } from '../games/blackjack';
import { playBaccarat } from '../games/baccarat';

export async function gameRoutes(app: FastifyInstance) {
  app.get('/slots', async () => ({ machines: listSlotMachines() }));

  app.post('/slots/spin', async (req: any) => {
    const { playerId, bet, machineId } = req.body;
    if (!playerId || !bet || bet <= 0 || !machineId) return { error: 'Invalid request' };
    if (!ledger.debit(playerId, bet, 'bet', `slots:${machineId}`)) return { error: 'Insufficient balance' };
    try {
      const result = spinSlots(machineId, bet);
      if (result.win > 0) ledger.credit(playerId, result.win, 'win', `slots:${machineId}`);
      return { ...result, balance: ledger.getBalance(playerId).balance };
    } catch (e: any) {
      ledger.credit(playerId, bet, 'bet', `slots:${machineId}`, { refund: true });
      return { error: e.message };
    }
  });

  app.post('/blackjack/play', async (req: any) => {
    const { playerId, bet } = req.body;
    if (!playerId || !bet || bet <= 0) return { error: 'Invalid request' };
    if (!ledger.debit(playerId, bet, 'bet', 'blackjack')) return { error: 'Insufficient balance' };
    const result = playBlackjack(bet);
    if (result.payout > 0) ledger.credit(playerId, result.payout, 'win', 'blackjack');
    return { ...result, balance: ledger.getBalance(playerId).balance };
  });

  app.post('/baccarat/play', async (req: any) => {
    const { playerId, bet, side } = req.body;
    if (!playerId || !bet || !['banker','player','tie'].includes(side)) return { error: 'Invalid request' };
    if (!ledger.debit(playerId, bet, 'bet', 'baccarat')) return { error: 'Insufficient balance' };
    const result = playBaccarat(bet, side);
    if (result.payout > 0) ledger.credit(playerId, result.payout, 'win', 'baccarat');
    return { ...result, balance: ledger.getBalance(playerId).balance };
  });
}
