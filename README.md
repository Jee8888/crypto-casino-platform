# Crypto Casino Platform (Slots + Baccarat + Blackjack)

**Licensed operation only.** Modular starter for online slots, baccarat, and blackjack with crypto. Deposits automatic; withdrawals require manual operator approval.

## Legal & Compliance Notice
- Use only in jurisdictions where you hold a valid gaming license.
- House edge / RTP must comply with your license and local regulations.
- All game math is transparent and configurable.
- You are responsible for full compliance, KYC/AML, geo-blocking, and legal review.

## Architecture Overview
- Backend (Node.js + TypeScript + Fastify)
- 10 Slot Machines with unique themes and configurable RTP
- Baccarat + Blackjack engines
- Internal ledger with auto deposit credit and pending withdrawal queue
- Admin endpoints for approvals

## Getting Started
```bash
cd backend
npm install
npm run dev
```

See docs/ARCHITECTURE.md for details.
