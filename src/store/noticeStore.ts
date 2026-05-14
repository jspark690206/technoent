import { create } from 'zustand';
import { Notice } from '@/types';

interface NoticeState {
  notices: Notice[];
  unreadCount: number;
  setNotices: (notices: Notice[]) => void;
  setUnreadCount: (count: number) => void;
  markAsRead: (noticeId: string, uid: string) => void;
}

export const useNoticeStore = create<NoticeState>((set) => ({
  notices: [],
  unreadCount: 0,
  setNotices: (notices) => set({ notices }),
  setUnreadCount: (unreadCount) => set({ unreadCount }),
  markAsRead: (noticeId, uid) =>
    set((state) => ({
      notices: state.notices.map((n) =>
        n.id === noticeId && !n.readBy.includes(uid)
          ? { ...n, readBy: [...n.readBy, uid] }
          : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    })),
}));
