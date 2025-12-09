export interface User {
  id: string;
  name: string;
  isOnline: boolean;
}

export interface Message {
  id: string;
  content: string;
  senderId: string;
  timestamp: Date;
}

export interface Conversation {
  user: User;
  lastMessage?: Message;
  unreadCount: number;
}
