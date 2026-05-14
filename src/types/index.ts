export interface User {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  workplace: string;
  industry: string;
  profileImageUrl: string;
  consultingAreas: string[];
  studentId?: string;
  graduationYear?: number;
  createdAt: Date;
  lastLoginAt: Date;
}

export interface Career {
  id: string;
  uid: string;
  category: string;
  title: string;
  detail: string;
  period: { from: string; to: string };
  createdAt: Date;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  authorUid: string;
  authorName: string;
  readBy: string[];
  createdAt: Date;
}

export interface ChatRoom {
  id: string;
  participants: string[];
  participantNames: Record<string, string>;
  lastMessage: string;
  lastMessageAt: Date;
}

export interface Message {
  id: string;
  senderUid: string;
  senderName: string;
  text: string;
  createdAt: Date;
}

export interface Memo {
  id: string;
  authorUid: string;
  targetUid: string;
  targetName: string;
  content: string;
  createdAt: Date;
}

export interface Schedule {
  id: string;
  uid: string;
  title: string;
  date: string;
  description?: string;
  createdAt: Date;
}

export interface AccountingSummary {
  id: string;
  year: number;
  month: number;
  income: number;
  expense: number;
  balance: number;
  note?: string;
  createdAt: Date;
}
