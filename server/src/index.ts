import http from "http";
import { Server } from "socket.io";
import { env } from "./lib/env";
import { createApp } from "./app";
import { registerSockets } from "./sockets";

const httpServer = http.createServer();
const io = new Server(httpServer, {
  cors: { origin: env.clientOrigin },
});

const app = createApp(io);
httpServer.on("request", app);

registerSockets(io);

httpServer.listen(env.port, () => {
  console.log(`ryde-server listening on http://localhost:${env.port}`);
});
