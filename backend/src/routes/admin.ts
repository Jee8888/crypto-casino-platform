import { FastifyInstance } from 'fastify';
import { ledger } from '../services/ledger';

export async function adminRoutes(app: FastifyInstance) {
  app.get('/withdrawals/pending', async () => ledger.getPendingWithdrawals());

  app.post('/withdrawals/:id/approve', async (req: any) => {
    const ok = ledger.approveWithdrawal(req.params.id);
    return { ok, message: ok ? 'Approved (add real crypto send)' : 'Not found' };
  });

  app.post('/withdrawals/:id/reject', async (req: any) => {
    const ok = ledger.rejectWithdrawal(req.params.id);
    return { ok, message: ok ? 'Rejected and refunded' : 'Not found' };
  });
}
