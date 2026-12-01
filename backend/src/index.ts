import Fastify from 'fastify';
import cors from '@fastify/cors';
import { ledger } from './services/ledger';
import { gameRoutes } from './routes/games';
import { walletRoutes } from './routes/wallet';
import { adminRoutes } from './routes/admin';

const app = Fastify({ logger: true });

app.register(cors, { origin: true });

app.get('/health', async () => ({ status: 'ok', licensed: true }));

app.register(gameRoutes, { prefix: '/api/games' });
app.register(walletRoutes, { prefix: '/api/wallet' });
app.register(adminRoutes, { prefix: '/api/admin' });

const start = async () => {
  try {
    await app.listen({ port: 3000, host: '0.0.0.0' });
    console.log('Casino platform running on http://localhost:3000');
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
