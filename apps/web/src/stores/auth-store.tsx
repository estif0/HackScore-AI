import { create } from "zustand";

export interface User {
  name: string;
  email: string;
  token: string; 
}

interface AuthState {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  login: (userData: User) => set({ user: userData }),
  logout: () => set({ user: null }),
  isAuthenticated: () => !!get().user,
}));

export default useAuthStore;
