export type AuthStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  Signup: undefined;
};

export interface PlacePoint {
  label: string;
  lat: number;
  lng: number;
}

export type AppStackParamList = {
  Tabs: undefined;
  BookRide: { pickup: PlacePoint; dropoff: PlacePoint };
  Matching: { rideId: string };
  LiveTrip: { rideId: string };
  Chat: { rideId: string };
  TripComplete: { rideId: string; fare: number };
  RideDetails: { rideId: string };
  PaymentMethods: undefined;
  RydeSafety: undefined;
};

export type TabParamList = {
  HomeTab: undefined;
  HistoryTab: undefined;
  InboxTab: undefined;
  ProfileTab: undefined;
};
