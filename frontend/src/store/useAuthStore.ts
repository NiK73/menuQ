import { create } from 'zustand';
import { User } from '@/services/authService';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  setUser: (user: User | null, token?: string) => void;
  clearUser: () => void;
  initializeAuth: () => void;
}

// Token TTL: 5 days in milliseconds
const TOKEN_TTL = 5 * 24 * 60 * 60 * 1000;

// Helper functions for localStorage with TTL
const saveToLocalStorage = (key: string, value: any) => {
  if (typeof window === 'undefined') return;
  
  const item = {
    value,
    expiry: Date.now() + TOKEN_TTL,
  };
  
  localStorage.setItem(key, JSON.stringify(item));
};

const getFromLocalStorage = (key: string) => {
  if (typeof window === 'undefined') return null;
  
  const itemStr = localStorage.getItem(key);
  if (!itemStr) return null;
  
  try {
    const item = JSON.parse(itemStr);
    
    // Check if expired
    if (Date.now() > item.expiry) {
      localStorage.removeItem(key);
      return null;
    }
    
    return item.value;
  } catch (error) {
    console.error('Error parsing localStorage item:', error);
    localStorage.removeItem(key);
    return null;
  }
};

const removeFromLocalStorage = (key: string) => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(key);
};

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isInitialized: false,

  setUser: (user, token) => {
    if (user && token) {
      // Save to localStorage with TTL
      saveToLocalStorage('auth_user', user);
      saveToLocalStorage('auth_token', token);
      
      // Also save to simple localStorage for API client
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', token);
        localStorage.setItem('tenantId', user.tenantId || '');
      }
    }
    
    set({ user, token, isAuthenticated: !!user, isInitialized: true });
  },

  clearUser: () => {
    // Clear from localStorage
    removeFromLocalStorage('auth_user');
    removeFromLocalStorage('auth_token');
    
    // Also clear simple localStorage for API client
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('tenantId');
    }
    
    set({ user: null, token: null, isAuthenticated: false });
  },

  initializeAuth: () => {
    // Rehydrate from localStorage on app start
    const savedUser = getFromLocalStorage('auth_user');
    const savedToken = getFromLocalStorage('auth_token');
    
    if (savedUser && savedToken) {
      // Restore simple localStorage for API client
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', savedToken);
        localStorage.setItem('tenantId', savedUser.tenantId || '');
      }
      
      set({ user: savedUser, token: savedToken, isAuthenticated: true, isInitialized: true });
    } else {
      // Clear everything if token expired
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('tenantId');
      }
      set({ user: null, token: null, isAuthenticated: false, isInitialized: true });
    }
  },
}));

