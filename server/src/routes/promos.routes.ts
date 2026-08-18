import { Router } from "express";
import { prisma } from "../lib/prisma";

export const promosRouter = Router();

promosRouter.get("/:code", async (req, res) => {
  const promo = await prisma.promoCode.findUnique({ where: { code: req.params.code.toUpperCase() } });
  if (!promo || promo.expiresAt < new Date()) {
    return res.status(404).json({ error: "Invalid or expired promo code" });
  }
  res.json(promo);
});
