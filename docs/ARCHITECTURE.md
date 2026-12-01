# Full Architecture

## Services
- Ledger: balances and transaction log
- 10 Slot Machines: GET /api/games/slots, POST /api/games/slots/spin with machineId
- Wallet: auto deposit credit, withdrawal requests to pending queue
- Admin: approve/reject withdrawals

## Next Extensions
- Real blockchain watcher
- Full blackjack state machine
- Provably fair seeds
- Admin UI
- Production database
