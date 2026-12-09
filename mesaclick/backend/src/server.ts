import http from 'http';
import { app } from './app';
import { env } from './config/env';
import { initSocket } from './realtime/socket';

const server = http.createServer(app);
initSocket(server);

server.listen(env.port, () => {
  console.log(`[MesaClick] Backend corriendo en http://localhost:${env.port}`);
});
