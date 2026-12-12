
export type UserRole = "USER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthData {
  user: User;
  token: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface Event {
  _id: string;
  title: string;
  description: string;
  eventCode: string;
  category: string;
  venue: string;
  city: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Pagination {
  currentPage: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface EventListResponse {
  success: boolean;
  data: Event[];
  pagination: Pagination;
}

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface Booking {
  _id: string;
  user: string;
  event: Event | string;
  tickets: number;
  totalPrice: number;
  bookingDate: string;
  status: BookingStatus;
  createdAt?: string;
  updatedAt?: string;
}
