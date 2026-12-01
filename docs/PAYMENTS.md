# Payment Structure

## Deposits
- GET /api/wallet/deposit-address?playerId=xxx&chain=ethereum → unique address
- Watcher detects confirmed txs and auto-credits ledger
- Simulated deposit endpoint still available for testing

## Withdrawals
- POST /api/wallet/withdraw {playerId, amount, toAddress, chain}
- Funds locked, request goes to pending queue
- Admin POST /api/admin/withdrawals/:id/approve {toAddress, amount, chain} → sends from hot wallet

## Env
HOT_WALLET_PRIVATE_KEY=0x...   # required for real payouts
ETH_RPC=...                    # optional

## Notes
- In-memory address storage (move to DB)
- Hot wallet must be funded
- Add proper indexing / Alchemy / QuickNode for production watcher
- Sweep excess funds to cold storage
