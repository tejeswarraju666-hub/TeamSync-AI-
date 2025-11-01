'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/firebase';

type UserRole = 'admin' | 'user';

interface UseUserRoleResult {
  role: UserRole | null;
  isLoading: boolean;
}

/**
 * A hook to get the current user's role from their ID token claims.
 * It handles token refreshes to ensure the role is up-to-date.
 */
export function useUserRole(): UseUserRoleResult {
  const { user, isUserLoading } = useUser();
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isUserLoading) {
      setIsLoading(true);
      return;
    }

    if (!user) {
      setRole(null);
      setIsLoading(false);
      return;
    }

    // Only proceed if user exists.
    const checkUserRole = async () => {
      setIsLoading(true);
      try {
        // Force refresh the token to get the latest custom claims.
        const idTokenResult = await user.getIdTokenResult(true);
        const userRole = idTokenResult.claims.role as UserRole;
        
        setRole(userRole || 'user');
      } catch (error) {
        console.error("Error getting user role:", error);
        // Default to 'user' role on error
        setRole('user');
      } finally {
        setIsLoading(false);
      }
    };

    checkUserRole();

  }, [user, isUserLoading]);

  return { role, isLoading };
}
