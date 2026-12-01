import { FastifyInstance } from 'fastify';
import { ledger } from '../services/ledger';
import { payments } from '../services/payments';

export async function walletRoutes(app: FastifyInstance) {
  app.get('/deposit-address', async (req: any) => {
    const { playerId, chain = 'ethereum' } = req.query;
    if (!playerId) return { error: 'playerId required' };
    const address = await payments.getDepositAddress(playerId, chain);
    return { address, chain, message: 'Send crypto here. Auto-credits after confirmations.' };
  });

  app.post('/deposit', async (req: any) => {
    const { playerId, amount } = req.body;
    if (!playerId || !amount || amount <= 0) return { error: 'Invalid' };
    const balance = ledger.credit(playerId, amount, 'deposit', undefined, { simulated: true });
    return { balance, message: 'Deposit credited (simulated)' };
  });

  app.post('/withdraw', async (req: any) => {
    const { playerId, amount, toAddress, chain = 'ethereum' } = req.body;
    if (!playerId || !amount || !toAddress) return { error: 'playerId, amount, and toAddress required' };
    const res = ledger.requestWithdrawal(playerId, amount);
    if (!res.ok) return { error: res.error };
    return { requestId: res.requestId, message: 'Withdrawal requested. Awaiting approval.', toAddress, chain, balance: ledger.getBalance(playerId) };
  });

  app.get('/balance/:playerId', async (req: any) => ledger.getBalance(req.params.playerId));
  app.get('/history/:playerId', async (req: any) => ledger.getHistory(req.params.playerId));
  app.get('/chains', async () => ({ chains: payments.getSupportedChains() }));
}
