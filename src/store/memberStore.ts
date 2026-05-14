import { create } from 'zustand';
import { User } from '@/types';

interface MemberState {
  members: User[];
  searchQuery: string;
  setMembers: (members: User[]) => void;
  setSearchQuery: (query: string) => void;
  filteredMembers: () => User[];
}

export const useMemberStore = create<MemberState>((set, get) => ({
  members: [],
  searchQuery: '',
  setMembers: (members) => set({ members }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  filteredMembers: () => {
    const { members, searchQuery } = get();
    if (!searchQuery.trim()) return members;
    const q = searchQuery.toLowerCase();
    return members.filter(
      (m) =>
        m.displayName.toLowerCase().includes(q) ||
        m.workplace.toLowerCase().includes(q) ||
        m.industry.toLowerCase().includes(q)
    );
  },
}));
