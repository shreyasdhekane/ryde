import "express-async-errors";
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { Server } from "socket.io";
import { authRouter } from "./routes/auth.routes";
import { placesRouter } from "./routes/places.routes";
import { vehiclesRouter } from "./routes/vehicles.routes";
import { promosRouter } from "./routes/promos.routes";
import { notificationsRouter } from "./routes/notifications.routes";
import { paymentMethodsRouter } from "./routes/paymentMethods.routes";
import { createRidesRouter } from "./routes/rides.routes";

export function createApp(io: Server) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.use("/auth", authRouter);
  app.use("/places", placesRouter);
  app.use("/vehicles", vehiclesRouter);
  app.use("/promos", promosRouter);
  app.use("/notifications", notificationsRouter);
  app.use("/payment-methods", paymentMethodsRouter);
  app.use("/rides", createRidesRouter(io));

  // express-async-errors forwards rejected promises from the routes above
  // here instead of letting them crash the process as unhandled rejections.
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
