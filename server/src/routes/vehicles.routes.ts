import { Router } from "express";
import { prisma } from "../lib/prisma";

export const vehiclesRouter = Router();

vehiclesRouter.get("/", async (_req, res) => {
  const vehicles = await prisma.vehicle.findMany();
  res.json(vehicles);
});
