import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";

export const paymentMethodsRouter = Router();
paymentMethodsRouter.use(requireAuth);

paymentMethodsRouter.get("/", async (req: AuthedRequest, res) => {
  const methods = await prisma.paymentMethod.findMany({
    where: { userId: req.userId },
    orderBy: [{ isDefault: "desc" }, { id: "asc" }],
  });
  res.json(methods);
});

const createSchema = z.object({
  type: z.enum(["CARD", "WALLET", "CASH"]),
  label: z.string().min(1),
});

paymentMethodsRouter.post("/", async (req: AuthedRequest, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const existing = await prisma.paymentMethod.count({ where: { userId: req.userId } });
  const method = await prisma.paymentMethod.create({
    data: { ...parsed.data, userId: req.userId!, isDefault: existing === 0 },
  });
  res.status(201).json(method);
});

paymentMethodsRouter.patch("/:id/default", async (req: AuthedRequest, res) => {
  const method = await prisma.paymentMethod.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!method) return res.status(404).json({ error: "Not found" });

  await prisma.$transaction([
    prisma.paymentMethod.updateMany({ where: { userId: req.userId }, data: { isDefault: false } }),
    prisma.paymentMethod.update({ where: { id: method.id }, data: { isDefault: true } }),
  ]);
  res.status(204).send();
});

paymentMethodsRouter.delete("/:id", async (req: AuthedRequest, res) => {
  await prisma.paymentMethod.deleteMany({ where: { id: req.params.id, userId: req.userId } });
  res.status(204).send();
});
