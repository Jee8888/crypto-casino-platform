import { FastifyInstance } from 'fastify';
import { ledger } from '../services/ledger';

export async function walletRoutes(app: FastifyInstance) {
  app.post('/deposit', async (req: any) => {
    const { playerId, amount } = req.body;
    if (!playerId || !amount || amount <= 0) return { error: 'Invalid' };
    const balance = ledger.credit(playerId, amount, 'deposit', undefined, { simulated: true });
    return { balance, message: 'Deposit auto-credited' };
  });

  app.post('/withdraw', async (req: any) => {
    const { playerId, amount } = req.body;
    const res = ledger.requestWithdrawal(playerId, amount);
    if (!res.ok) return { error: res.error };
    return { requestId: res.requestId, message: 'Withdrawal requested. Awaiting approval.', balance: ledger.getBalance(playerId) };
  });

  app.get('/balance/:playerId', async (req: any) => ledger.getBalance(req.params.playerId));
  app.get('/history/:playerId', async (req: any) => ledger.getHistory(req.params.playerId));
}
