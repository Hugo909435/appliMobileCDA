// ─────────────────────────────────────────────
// Enums
// ─────────────────────────────────────────────

export enum BookingStatus {
  Pending = 'pending',       // En attente de confirmation du conducteur
  Confirmed = 'confirmed',   // Confirmée
  Cancelled = 'cancelled',   // Annulée (par le passager ou le conducteur)
  Completed = 'completed',   // Trajet terminé
}

export enum NotificationType {
  BookingRequest = 'booking_request',     // Nouvelle demande de réservation
  BookingConfirmed = 'booking_confirmed', // Réservation acceptée
  BookingCancelled = 'booking_cancelled', // Réservation annulée
  NewMessage = 'new_message',             // Nouveau message reçu
  TripCancelled = 'trip_cancelled',       // Trajet annulé par le conducteur
}

// ─────────────────────────────────────────────
// Coordinates
// ─────────────────────────────────────────────

export interface Coordinates {
  lat: number;
  lng: number;
}

// ─────────────────────────────────────────────
// User
// ─────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phone?: string;
  bio?: string;
  rating?: number;        // Moyenne des notes reçues (1-5)
  tripsAsDriver: number;  // Nombre de trajets effectués en tant que conducteur
  tripsAsPassenger: number;
  createdAt: Date;
}

// ─────────────────────────────────────────────
// Trip
// ─────────────────────────────────────────────

export interface Trip {
  id: string;
  driverId: string;
  driverName: string;
  departureLabel: string;
  destinationLabel: string;
  departureLat: number;
  departureLng: number;
  destinationLat: number;
  destinationLng: number;
  departureDateTime: Date;
  seatsTotal: number;
  seatsAvailable: number;
  price: number;           // Prix par passager (en €)
  description?: string;
  createdAt: Date;
}

// ─────────────────────────────────────────────
// Booking
// ─────────────────────────────────────────────

export interface Booking {
  id: string;
  tripId: string;
  userId: string;
  status: BookingStatus;
  seatsBooked: number;     // Nombre de places réservées
  createdAt: Date;
}

// ─────────────────────────────────────────────
// Message
// ─────────────────────────────────────────────

export interface Message {
  id: string;
  tripId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: Date;
}

// ─────────────────────────────────────────────
// AppNotification
// ─────────────────────────────────────────────

export interface AppNotification {
  id: string;
  userId: string;           // Destinataire
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  relatedId?: string;       // tripId ou bookingId selon le contexte
  createdAt: Date;
}
