import { v4 as uuid } from 'uuid';

export interface Transaction {
  id: string;
  playerId: string;
  type: 'deposit' | 'bet' | 'win' | 'withdrawal_request' | 'withdrawal_paid' | 'withdrawal_rejected';
  amount: number;
  game?: string;
  meta?: any;
  createdAt: Date;
  status?: string;
}

export interface Player {
  id: string;
  balance: number;
  pendingWithdrawals: number;
}

class Ledger {
  private players = new Map<string, Player>();
  private transactions: Transaction[] = [];

  getOrCreatePlayer(playerId: string): Player {
    if (!this.players.has(playerId)) {
      this.players.set(playerId, { id: playerId, balance: 0, pendingWithdrawals: 0 });
    }
    return this.players.get(playerId)!;
  }

  credit(playerId: string, amount: number, type: Transaction['type'], game?: string, meta?: any) {
    const p = this.getOrCreatePlayer(playerId);
    p.balance += amount;
    this.transactions.push({ id: uuid(), playerId, type, amount, game, meta, createdAt: new Date() });
    return p.balance;
  }

  debit(playerId: string, amount: number, type: Transaction['type'], game?: string, meta?: any): boolean {
    const p = this.getOrCreatePlayer(playerId);
    if (p.balance < amount) return false;
    p.balance -= amount;
    this.transactions.push({ id: uuid(), playerId, type, amount: -amount, game, meta, createdAt: new Date() });
    return true;
  }

  requestWithdrawal(playerId: string, amount: number) {
    const p = this.getOrCreatePlayer(playerId);
    if (amount <= 0 || p.balance < amount) return { ok: false, error: 'Insufficient balance' };
    p.balance -= amount;
    p.pendingWithdrawals += amount;
    const id = uuid();
    this.transactions.push({ id, playerId, type: 'withdrawal_request', amount: -amount, meta: { requestId: id }, createdAt: new Date(), status: 'pending' });
    return { ok: true, requestId: id };
  }

  approveWithdrawal(requestId: string): boolean {
    const tx = this.transactions.find(t => t.id === requestId && t.type === 'withdrawal_request' && t.status === 'pending');
    if (!tx) return false;
    tx.status = 'approved';
    const p = this.getOrCreatePlayer(tx.playerId);
    p.pendingWithdrawals -= Math.abs(tx.amount);
    this.transactions.push({ id: uuid(), playerId: tx.playerId, type: 'withdrawal_paid', amount: tx.amount, meta: { requestId }, createdAt: new Date() });
    return true;
  }

  rejectWithdrawal(requestId: string): boolean {
    const tx = this.transactions.find(t => t.id === requestId && t.type === 'withdrawal_request' && t.status === 'pending');
    if (!tx) return false;
    tx.status = 'rejected';
    const p = this.getOrCreatePlayer(tx.playerId);
    const amt = Math.abs(tx.amount);
    p.balance += amt;
    p.pendingWithdrawals -= amt;
    this.transactions.push({ id: uuid(), playerId: tx.playerId, type: 'withdrawal_rejected', amount: amt, meta: { requestId }, createdAt: new Date() });
    return true;
  }

  getBalance(playerId: string) { return this.getOrCreatePlayer(playerId); }
  getPendingWithdrawals() { return this.transactions.filter(t => t.type === 'withdrawal_request' && t.status === 'pending'); }
  getHistory(playerId: string) { return this.transactions.filter(t => t.playerId === playerId).slice(-50); }
}

export const ledger = new Ledger();
