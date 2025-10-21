'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Initialize auth from localStorage on app start
    // Note: We don't include initializeAuth in deps because Zustand functions are stable
    useAuthStore.getState().initializeAuth();
  }, []);

  return <>{children}</>;
}

