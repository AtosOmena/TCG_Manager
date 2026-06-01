export type Role = 'ADMIN' | 'PLAYER' | 'CROWD';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  userId: number;
  name: string;
  email: string;
  role: Role;
}

export interface Event {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  createdBy: string;
  createdAt: string;
}

export interface Deck {
  id: number;
  name: string;
  description: string;
  ownerId: number;
  ownerName: string;
  deckHash: string;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  user: string;
  action: string;
  ipAddress: string;
  timestamp: string;
}
