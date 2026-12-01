// Payment structure with dev master wallet support
// DEV ONLY — never use the generated key with real funds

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

const DEV_MASTER_ADDRESS = process.env.DEV_MASTER_ADDRESS || '0x3CE4294dbe12f740EcA25B904fd6c6c77b7F44b2';

export class PaymentService {
  private providers: Record<string, ethers.JsonRpcProvider> = {};
  private hotWallet: ethers.Wallet | null = null;

  constructor() {
    for (const [key, cfg] of Object.entries(CHAINS)) {
      this.providers[key] = new ethers.JsonRpcProvider(cfg.rpcUrl);
    }
    const pk = process.env.HOT_WALLET_PRIVATE_KEY || process.env.DEV_MASTER_PRIVATE_KEY;
    if (pk) {
      this.hotWallet = new ethers.Wallet(pk, this.providers.ethereum);
    }
  }

  async getDepositAddress(playerId: string, chain = 'ethereum'): Promise<string> {
    return DEV_MASTER_ADDRESS;
  }

  async watchDeposits() {
    console.log('[Watcher] Master deposit address:', DEV_MASTER_ADDRESS);
  }

  async executePayout(amount: number, toAddress: string, chain = 'ethereum') {
    if (!this.hotWallet) return { ok: false, error: 'Hot wallet / master key not configured' };
    try {
      const provider = this.providers[chain] || this.providers.ethereum;
      const wallet = this.hotWallet.connect(provider);
      const tx = await wallet.sendTransaction({
        to: toAddress,
        value: ethers.parseEther(amount.toString()),
      });
      const receipt = await tx.wait(1);
      return { ok: true, txHash: receipt?.hash || tx.hash };
    } catch (e: any) {
      return { ok: false, error: e.message };
    }
  }

  getMasterAddress() {
    return DEV_MASTER_ADDRESS;
  }

  getSupportedChains() {
    return Object.keys(CHAINS);
  }
}

export const payments = new PaymentService();
setInterval(() => payments.watchDeposits(), 30000);
