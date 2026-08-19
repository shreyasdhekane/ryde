import { Router } from "express";
import { Server } from "socket.io";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { estimateFare, haversineKm } from "../utils/fare";
import { runRideSimulation } from "../sockets/driverSimulation";

const createRideSchema = z.object({
  vehicleId: z.string(),
  promoCode: z.string().optional(),
  pickup: z.object({ label: z.string(), lat: z.number(), lng: z.number() }),
  dropoff: z.object({ label: z.string(), lat: z.number(), lng: z.number() }),
  // Payment is selected here but not charged until the trip completes (see /rating);
  // there's no saved-payment-method CRUD yet, so this stays a plain enum for now.
  paymentMethod: z.enum(["CARD", "WALLET", "CASH"]).default("CASH"),
  shared: z.boolean().default(false),
});

const cancelSchema = z.object({ reason: z.string().min(1) });
const ratingSchema = z.object({ stars: z.number().min(1).max(5), mood: z.string().optional(), tip: z.number().min(0).default(0), comment: z.string().optional() });

const ACTIVE_STATUSES = ["REQUESTED", "MATCHING", "DRIVER_ASSIGNED", "DRIVER_ARRIVING", "IN_PROGRESS"] as const;

export function createRidesRouter(io: Server) {
  const router = Router();
  router.use(requireAuth);

  router.post("/", async (req: AuthedRequest, res) => {
    const parsed = createRideSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const { vehicleId, promoCode, pickup, dropoff, shared } = parsed.data;

    const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle) return res.status(404).json({ error: "Unknown vehicle type" });

    const promo = promoCode
      ? await prisma.promoCode.findUnique({ where: { code: promoCode.toUpperCase() } })
      : null;

    const distanceKm = haversineKm(pickup, dropoff);
    const fareEstimate = estimateFare({
      baseFare: vehicle.baseFare,
      perKmRate: vehicle.perKmRate,
      distanceKm,
      discountType: promo?.discountType ?? null,
      discountValue: promo?.value ?? null,
      shared,
    });

    const ride = await prisma.ride.create({
      data: {
        userId: req.userId!,
        vehicleId,
        promoId: promo?.id,
        status: "MATCHING",
        pickupLabel: pickup.label,
        pickupLat: pickup.lat,
        pickupLng: pickup.lng,
        dropoffLabel: dropoff.label,
        dropoffLat: dropoff.lat,
        dropoffLng: dropoff.lng,
        fareEstimate,
        shared,
      },
    });

    runRideSimulation(io, ride.id).catch((err) => console.error("ride simulation failed", err));

    res.status(201).json(ride);
  });

  router.get("/", async (req: AuthedRequest, res) => {
    const filter = req.query.status;
    const where =
      filter === "active"
        ? { userId: req.userId, status: { in: [...ACTIVE_STATUSES] } }
        : filter === "completed"
        ? { userId: req.userId, status: "COMPLETED" as const }
        : filter === "cancelled"
        ? { userId: req.userId, status: "CANCELLED" as const }
        : { userId: req.userId };

    const rides = await prisma.ride.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { driver: true, vehicle: true },
    });
    res.json(rides);
  });

  router.get("/:id", async (req: AuthedRequest, res) => {
    const ride = await prisma.ride.findFirst({
      where: { id: req.params.id, userId: req.userId },
      include: { driver: true, vehicle: true, promo: true, rating: true, transaction: true },
    });
    if (!ride) return res.status(404).json({ error: "Not found" });
    res.json(ride);
  });

  router.get("/:id/messages", async (req: AuthedRequest, res) => {
    const messages = await prisma.message.findMany({
      where: { rideId: req.params.id },
      orderBy: { sentAt: "asc" },
    });
    res.json(messages);
  });

  router.post("/:id/cancel", async (req: AuthedRequest, res) => {
    const parsed = cancelSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const ride = await prisma.ride.findFirst({ where: { id: req.params.id, userId: req.userId } });
    if (!ride) return res.status(404).json({ error: "Not found" });

    const feeApplies = ride.status === "DRIVER_ARRIVING" || ride.status === "IN_PROGRESS";
    const updated = await prisma.ride.update({
      where: { id: ride.id },
      data: {
        status: "CANCELLED",
        cancelReason: parsed.data.reason,
        fareFinal: feeApplies ? Math.round(ride.fareEstimate * 0.15 * 100) / 100 : 0,
      },
    });

    io.to(`ride:${ride.id}`).emit("ride:status", { status: "CANCELLED" });
    res.json(updated);
  });

  router.post("/:id/rating", async (req: AuthedRequest, res) => {
    const parsed = ratingSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const ride = await prisma.ride.findFirst({ where: { id: req.params.id, userId: req.userId } });
    if (!ride || ride.status !== "COMPLETED") return res.status(400).json({ error: "Ride is not completed yet" });

    const rating = await prisma.rating.create({ data: { rideId: ride.id, ...parsed.data } });

    await prisma.transaction.create({
      data: {
        rideId: ride.id,
        amount: (ride.fareFinal ?? ride.fareEstimate) + parsed.data.tip,
        method: "CARD",
        status: "succeeded",
      },
    });

    res.status(201).json(rating);
  });

  return router;
}
