
export type UserRole = 'driver' | 'passenger';

export interface User {
  id: string;
  name: string;
  phone: string;
  photo: string;
  role: UserRole;
  password?: string;
}

export interface Driver extends User {
  vehiclePlate: string;
  vehicleModel: string;
  isOnline: boolean;
  isBusy: boolean;
  rating: number;
  ratingCount: number;
  heading?: number;
  location?: {
    lat: number;
    lng: number;
  };
}

export type RideStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';

export interface Ride {
  id: string;
  passengerId: string;
  driverId: string;
  passengerLocation: { lat: number; lng: number };
  destinationLocation: { lat: number; lng: number };
  status: RideStatus;
  timestamp: number;
  rated?: boolean;
  price?: number;
}

export type MessageStatus = 'sent' | 'read';

export interface Message {
  id: string;
  rideId: string;
  senderId: string;
  text: string;
  timestamp: number;
  status: MessageStatus;
}

// AI Related Types
export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  isThinking?: boolean;
  mapsLinks?: { uri: string; title: string }[];
  videoUrl?: string;
}
