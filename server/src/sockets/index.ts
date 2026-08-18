import { Server } from "socket.io";
import { prisma } from "../lib/prisma";
import { scheduleCannedDriverReply } from "./driverSimulation";

export function registerSockets(io: Server) {
  io.on("connection", (socket) => {
    socket.on("join_ride", (rideId: string) => {
      socket.join(`ride:${rideId}`);
    });

    socket.on("leave_ride", (rideId: string) => {
      socket.leave(`ride:${rideId}`);
    });

    socket.on("message:send", async ({ rideId, body }: { rideId: string; body: string }) => {
      const message = await prisma.message.create({
        data: { rideId, sender: "rider", body },
      });
      io.to(`ride:${rideId}`).emit("message:new", message);
      scheduleCannedDriverReply(io, rideId);
    });
  });
}
