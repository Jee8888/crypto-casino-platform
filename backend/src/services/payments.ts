// Payment structure: deposits (auto-credit via watcher) + withdrawals (manual approve → payout)
// Supports EVM chains via ethers. Extend for other chains as needed.
// IMPORTANT: Never commit real private keys. Use env vars.

import { ethers } from 'ethers';
import { ledger } from './ledger';

export interface ChainConfig {
  name: string;
  rpcUrl: string;
  chainId: number;
  confirmations: number;
  nativeSymbol: string;
}

const CHAINS: Record<string, ChainConfig> = {
  ethereum: {
    name: 'Ethereum',
    rpcUrl: process.env.ETH_RPC || 'https://eth.llamarpc.com',
    chainId: 1,
    confirmations: 12,
    nativeSymbol: 'ETH',
  },
  polygon: {
    name: 'Polygon',
    rpcUrl: process.env.POLYGON_RPC || 'https://polygon-rpc.com',
    chainId: 137,
    confirmations: 30,
    nativeSymbol: 'MATIC',
  },
};

const depositAddresses = new Map<string, { address: string; chain: string }>();

export class PaymentService {
  private providers: Record<string, ethers.JsonRpcProvider> = {};
  private hotWallet: ethers.Wallet | null = null;

  constructor() {
    for (const [key, cfg] of Object.entries(CHAINS)) {
      this.providers[key] = new ethers.JsonRpcProvider(cfg.rpcUrl);
    }
    if (process.env.HOT_WALLET_PRIVATE_KEY) {
      this.hotWallet = new ethers.Wallet(process.env.HOT_WALLET_PRIVATE_KEY, this.providers.ethereum);
    }
  }

  async getDepositAddress(playerId: string, chain = 'ethereum'): Promise<string> {
    const key = `${playerId}:${chain}`;
    if (depositAddresses.has(key)) return depositAddresses.get(key)!.address;
    const wallet = ethers.Wallet.createRandom();
    const address = wallet.address;
    depositAddresses.set(key, { address, chain });
    console.log(`[DEMO] Deposit address for ${playerId} on ${chain}: ${address}`);
    return address;
  }

  async watchDeposits() {
    console.log('[Watcher] Checking deposits... (implement block scanning or indexer)');
  }

  async executePayout(playerId: string, amount: number, toAddress: string, chain = 'ethereum') {
    if (!this.hotWallet) return { ok: false, error: 'Hot wallet not configured' };
    try {
      const provider = this.providers[chain] || this.providers.ethereum;
      const wallet = this.hotWallet.connect(provider);
      const tx = await wallet.sendTransaction({
        to: toAddress,
        value: ethers.parseEther(amount.toString()),
      });
      await tx.wait(1);
      return { ok: true, txHash: tx.hash };
    } catch (e: any) {
      return { ok: false, error: e.message };
    }
  }

  getSupportedChains() {
    return Object.keys(CHAINS);
  }
}

export const payments = new PaymentService();
setInterval(() => payments.watchDeposits(), 30000);
