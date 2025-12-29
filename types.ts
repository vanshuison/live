export enum AppScreen {
  AUTH = 'AUTH',
  ONBOARDING = 'ONBOARDING',
  MAP = 'MAP',
  FRIENDS = 'FRIENDS',
  CHATS = 'CHATS',
  PROFILE = 'PROFILE',
  SETTINGS = 'SETTINGS',
  CHAT = 'CHAT',
  ADD_FRIEND = 'ADD_FRIEND',
  NOTIFICATIONS = 'NOTIFICATIONS'
}

export interface Location {
  lat: number;
  lng: number;
  lastUpdated: number; // Timestamp
  heading?: number;
  speed?: number;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  avatarUrl: string;
  location: Location | null;
  isSharing: boolean;
  batteryLevel: number;
  status: 'active' | 'inactive';
  joinedAt: number;
}

export interface FriendRequest {
  id: string;
  fromUser: User;
  timestamp: number;
}

export interface Message {
  id: string;
  conversationId: string; // Unique ID for the pair of users
  senderId: string;
  text: string;
  timestamp: number;
  isRead: boolean;
}

export interface Notification {
  id: string;
  type: 'alert' | 'system' | 'friend_req';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
}

export interface AuthSession {
  userId: string;
  token: string;
  expiresAt: number;
}