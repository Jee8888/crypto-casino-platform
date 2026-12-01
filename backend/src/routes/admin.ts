import { FastifyInstance } from 'fastify';
import { ledger } from '../services/ledger';
import { payments } from '../services/payments';

export async function adminRoutes(app: FastifyInstance) {
  app.get('/withdrawals/pending', async () => ledger.getPendingWithdrawals());

  app.post('/withdrawals/:id/approve', async (req: any) => {
    const { id } = req.params;
    const { toAddress, chain = 'ethereum', amount } = req.body || {};
    const ok = ledger.approveWithdrawal(id);
    if (!ok) return { ok: false, message: 'Not found or already processed' };

    let txHash;
    if (toAddress && amount) {
      const result = await payments.executePayout('player', Number(amount), toAddress, chain);
      if (!result.ok) return { ok: true, message: 'Ledger approved but payout failed: ' + result.error };
      txHash = result.txHash;
    }

    return { ok: true, message: txHash ? `Approved and sent — tx: ${txHash}` : 'Approved (provide toAddress + amount for on-chain send)', txHash };
  });

  app.post('/withdrawals/:id/reject', async (req: any) => {
    const ok = ledger.rejectWithdrawal(req.params.id);
    return { ok, message: ok ? 'Rejected and funds returned' : 'Not found' };
  });
}
