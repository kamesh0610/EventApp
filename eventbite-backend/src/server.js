import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { createSocketServer } from './sockets/index.js';

async function bootstrap() {
  await connectDatabase();

  const server = http.createServer(app);
  const io = createSocketServer(server);

  // Expose io in requests (for controllers emitting events)
  app.use((req, _res, next) => {
    req.io = io;
    next();
  });

  server.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`EventBite API listening on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server', err);
  process.exit(1);
});