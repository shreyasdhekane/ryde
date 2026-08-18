import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";

export const placesRouter = Router();
placesRouter.use(requireAuth);

placesRouter.get("/", async (req: AuthedRequest, res) => {
  const places = await prisma.savedPlace.findMany({ where: { userId: req.userId } });
  res.json(places);
});

const createSchema = z.object({
  label: z.string().min(1),
  address: z.string().min(1),
  lat: z.number(),
  lng: z.number(),
});

placesRouter.post("/", async (req: AuthedRequest, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const place = await prisma.savedPlace.create({ data: { ...parsed.data, userId: req.userId! } });
  res.status(201).json(place);
});

placesRouter.delete("/:id", async (req: AuthedRequest, res) => {
  await prisma.savedPlace.deleteMany({ where: { id: req.params.id, userId: req.userId } });
  res.status(204).send();
});
