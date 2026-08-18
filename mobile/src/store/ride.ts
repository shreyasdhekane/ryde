import { create } from 'zustand';

export interface SimulatedDriver {
  id: string;
  name: string;
  photoUrl: string;
  rating: number;
  car: string;
  plate: string;
}

export type RideStatus =
  | 'REQUESTED'
  | 'MATCHING'
  | 'DRIVER_ASSIGNED'
  | 'DRIVER_ARRIVING'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

interface RideState {
  rideId: string | null;
  status: RideStatus | null;
  driver: SimulatedDriver | null;
  driverLocation: { lat: number; lng: number } | null;
  setRide: (rideId: string) => void;
  setStatus: (status: RideStatus) => void;
  setDriver: (driver: SimulatedDriver) => void;
  setDriverLocation: (loc: { lat: number; lng: number }) => void;
  reset: () => void;
}

export const useRideStore = create<RideState>((set) => ({
  rideId: null,
  status: null,
  driver: null,
  driverLocation: null,

  setRide: (rideId) => set({ rideId, status: 'REQUESTED', driver: null, driverLocation: null }),
  setStatus: (status) => set({ status }),
  setDriver: (driver) => set({ driver }),
  setDriverLocation: (driverLocation) => set({ driverLocation }),
  reset: () => set({ rideId: null, status: null, driver: null, driverLocation: null }),
}));
