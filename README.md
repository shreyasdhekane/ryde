# Ryde

A ride-hailing app: React Native rider app + Node/Express API, with a simulated
driver-matching and live-tracking engine standing in for a real driver fleet.

See the full scope, architecture, and roadmap here: the build-scope artifact
shared in this conversation.

## Structure

```
server/   Express + Prisma + Socket.io API, plus the driver simulation engine
mobile/   Expo (React Native) rider app
```

## Prerequisites

- Node.js 20+
- A PostgreSQL database (local install, or a free hosted one from
  [Neon](https://neon.tech) or [Supabase](https://supabase.com) — either works
  and needs no local Postgres install)
- [Expo Go](https://expo.dev/go) on your phone, or an Android/iOS simulator

## 1. Backend

```
cd server
cp .env.example .env       # then fill in DATABASE_URL and JWT_SECRET
npm install
npm run prisma:migrate     # creates the tables
npm run seed                # adds vehicle types, a promo code, and 3 simulated drivers
npm run dev                  # starts the API on http://localhost:4000
```

`GET http://localhost:4000/health` should return `{ "ok": true }` once it's running.

## 2. Mobile app

```
cd mobile
npm install
npm start
```

Scan the QR code with Expo Go. By default the app talks to
`http://10.0.2.2:4000` (the Android-emulator alias for your machine's
localhost). If you're on a physical device, set `EXPO_PUBLIC_API_URL` to your
machine's LAN IP before starting Expo, e.g.:

```
EXPO_PUBLIC_API_URL=http://192.168.1.23:4000 npm start
```

## Trying the core flow

1. Sign up in the app.
2. From Home, tap a destination (two demo destinations are seeded in since
   there's no Places autocomplete key wired up yet).
3. Pick a car type and confirm — this creates a ride and kicks off the driver
   simulation engine on the server.
4. Watch the matching screen; after a few seconds a simulated driver is
   assigned and you're moved to the live-tracking screen, where the driver's
   marker walks the route in real time over the WebSocket.
5. Message the driver from the Chat screen — it replies with a canned message
   after a short delay.
6. On arrival, rate the trip and add a tip to complete it and see it land in
   Bookings.

## Notes on what's stubbed for now

- Destination search is two hardcoded points, not live Places autocomplete.
- Payment method selection is UI-only; Stripe test-mode integration is the
  next phase (see the roadmap).
- The driver's route is a straight-line interpolation between pickup and
  dropoff, not a real routed polyline from a Directions API.
