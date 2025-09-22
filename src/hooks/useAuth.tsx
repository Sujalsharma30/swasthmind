import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { 
  api, 
  getMe, 
  loginUser, 
  signupUser, 
  createGuestSession, 
  upgradeGuestAccount, 
  logoutUser,
  AuthUser 
} from "@/lib/api";

type AuthContextType = {
  user: AuthUser | null;
  loading: boolean;
  isGuest: boolean;
  isAuthenticated: boolean;
  // Authentication methods
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string; errors?: any }>;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; message?: string; errors?: any }>;
  logout: () => Promise<void>;
  // Guest methods
  continueAsGuest: (preferences?: { language?: string; theme?: string }) => Promise<{ success: boolean; message?: string }>;
  upgradeAccount: (name: string, email: string, password: string) => Promise<{ success: boolean; message?: string; errors?: any }>;
  // Utility methods
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user/guest info on mount
  const refreshUser = useCallback(async () => {
    try {
      const me = await getMe();
      setUser(me);
    } catch (error) {
      console.error('Failed to refresh user:', error);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    
    (async () => {
      try {
        await refreshUser();
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    })();
    
    return () => {
      isMounted = false;
    };
  }, [refreshUser]);

  const value = useMemo<AuthContextType>(() => ({
    user,
    loading,
    isGuest: user?.type === 'guest',
    isAuthenticated: user?.type === 'user',
    refreshUser,

    // Login user with detailed error handling
    async login(email, password) {
      try {
        const res = await loginUser(email, password);
        
        if (!res.ok) {
          const errorData = await res.json();
          return {
            success: false,
            message: errorData.message || 'Login failed',
            errors: errorData.errors
          };
        }

        const data = await res.json();
        await refreshUser();
        
        return {
          success: true,
          message: data.message || 'Login successful'
        };
      } catch (error) {
        console.error('Login error:', error);
        return {
          success: false,
          message: 'Network error. Please check your connection.'
        };
      }
    },

    // Signup user with detailed error handling
    async signup(name, email, password) {
      try {
        const guestSessionId = user?.type === 'guest' ? user.id : undefined;
        const res = await signupUser(name, email, password, guestSessionId);
        
        if (!res.ok) {
          const errorData = await res.json();
          return {
            success: false,
            message: errorData.message || 'Signup failed',
            errors: errorData.errors
          };
        }

        const data = await res.json();
        await refreshUser();
        
        return {
          success: true,
          message: data.message || 'Account created successfully'
        };
      } catch (error) {
        console.error('Signup error:', error);
        return {
          success: false,
          message: 'Network error. Please check your connection.'
        };
      }
    },

    // Continue as guest
    async continueAsGuest(preferences = {}) {
      try {
        const res = await createGuestSession(preferences);
        
        if (!res.ok) {
          const errorData = await res.json();
          return {
            success: false,
            message: errorData.message || 'Failed to create guest session'
          };
        }

        const data = await res.json();
        await refreshUser();
        
        return {
          success: true,
          message: data.message || 'Guest session created'
        };
      } catch (error) {
        console.error('Guest session error:', error);
        return {
          success: false,
          message: 'Network error. Please check your connection.'
        };
      }
    },

    // Upgrade guest account to full user
    async upgradeAccount(name, email, password) {
      try {
        if (user?.type !== 'guest') {
          return {
            success: false,
            message: 'Only guest accounts can be upgraded'
          };
        }

        const res = await upgradeGuestAccount(name, email, password);
        
        if (!res.ok) {
          const errorData = await res.json();
          return {
            success: false,
            message: errorData.message || 'Account upgrade failed',
            errors: errorData.errors
          };
        }

        const data = await res.json();
        await refreshUser();
        
        return {
          success: true,
          message: data.message || 'Account upgraded successfully'
        };
      } catch (error) {
        console.error('Upgrade error:', error);
        return {
          success: false,
          message: 'Network error. Please check your connection.'
        };
      }
    },

    // Logout user or guest
    async logout() {
      try {
        await logoutUser();
      } catch (error) {
        console.error('Logout error:', error);
      } finally {
        setUser(null);
      }
    },
  }), [user, loading, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
