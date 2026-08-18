import { Server } from "socket.io";
import { prisma } from "../lib/prisma";

const TICK_MS = 2000;
const ARRIVING_TICKS = 4; // driver walks from a random nearby spot to pickup
const TRIP_TICKS = 8; // driver walks from pickup to dropoff

const CANNED_DRIVER_REPLIES = [
  "On my way!",
  "Should be there in a few minutes.",
  "Traffic is light, right on schedule.",
  "I'm right outside.",
  "Sounds good 👍",
];

interface LatLng {
  lat: number;
  lng: number;
}

function lerp(a: LatLng, b: LatLng, t: number): LatLng {
  return { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t };
}

function jitterNear(point: LatLng, km: number): LatLng {
  const degPerKm = 1 / 111;
  return {
    lat: point.lat + (Math.random() - 0.5) * 2 * km * degPerKm,
    lng: point.lng + (Math.random() - 0.5) * 2 * km * degPerKm,
  };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function emitPing(io: Server, rideId: string, point: LatLng) {
  await prisma.driverLocationPing.create({
    data: { rideId, lat: point.lat, lng: point.lng },
  });
  io.to(`ride:${rideId}`).emit("ride:location", point);
}

async function walk(io: Server, rideId: string, from: LatLng, to: LatLng, ticks: number) {
  for (let i = 1; i <= ticks; i++) {
    await sleep(TICK_MS);
    await emitPing(io, rideId, lerp(from, to, i / ticks));
  }
}

/**
 * Fire-and-forget: takes a REQUESTED ride from matching through completion,
 * standing in for a real driver app + fleet dispatcher.
 */
export async function runRideSimulation(io: Server, rideId: string) {
  const ride = await prisma.ride.findUniqueOrThrow({ where: { id: rideId } });
  const room = `ride:${rideId}`;

  // -- matching --------------------------------------------------------
  await sleep(3000 + Math.random() * 5000);

  const busyDriverIds = (
    await prisma.ride.findMany({
      where: { status: { in: ["DRIVER_ASSIGNED", "DRIVER_ARRIVING", "IN_PROGRESS"] } },
      select: { driverId: true },
    })
  ).map((r) => r.driverId);

  const driver = await prisma.simulatedDriver.findFirst({
    where: { id: { notIn: busyDriverIds.filter((id): id is string => !!id) } },
  });

  if (!driver) {
    await prisma.ride.update({ where: { id: rideId }, data: { status: "CANCELLED", cancelReason: "no_drivers_available" } });
    io.to(room).emit("ride:status", { status: "CANCELLED", reason: "no_drivers_available" });
    return;
  }

  await prisma.ride.update({
    where: { id: rideId },
    data: { driverId: driver.id, status: "DRIVER_ASSIGNED", matchedAt: new Date() },
  });
  io.to(room).emit("ride:driver_assigned", driver);

  // -- driver arriving to pickup ---------------------------------------
  await prisma.ride.update({ where: { id: rideId }, data: { status: "DRIVER_ARRIVING" } });
  io.to(room).emit("ride:status", { status: "DRIVER_ARRIVING" });

  const pickup: LatLng = { lat: ride.pickupLat, lng: ride.pickupLng };
  const dropoff: LatLng = { lat: ride.dropoffLat, lng: ride.dropoffLng };
  const driverStart = jitterNear(pickup, 1.2);

  await walk(io, rideId, driverStart, pickup, ARRIVING_TICKS);

  // -- trip in progress --------------------------------------------------
  await prisma.ride.update({ where: { id: rideId }, data: { status: "IN_PROGRESS", startedAt: new Date() } });
  io.to(room).emit("ride:status", { status: "IN_PROGRESS" });

  await walk(io, rideId, pickup, dropoff, TRIP_TICKS);

  // -- completed -----------------------------------------------------
  await prisma.ride.update({
    where: { id: rideId },
    data: { status: "COMPLETED", completedAt: new Date(), fareFinal: ride.fareEstimate },
  });
  io.to(room).emit("ride:completed", { rideId, fareFinal: ride.fareEstimate });
}

export function scheduleCannedDriverReply(io: Server, rideId: string) {
  setTimeout(async () => {
    const body = CANNED_DRIVER_REPLIES[Math.floor(Math.random() * CANNED_DRIVER_REPLIES.length)];
    const message = await prisma.message.create({
      data: { rideId, sender: "driver", body },
    });
    io.to(`ride:${rideId}`).emit("message:new", message);
  }, 1200 + Math.random() * 1800);
}
