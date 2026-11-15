import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, Language } from '../types/index.js';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  token: string | null;
  isLoading: boolean;
  sendOtp: (phone: string, purpose?: string) => Promise<{ success: boolean; devOtp?: string; error?: string }>;
  verifyOtp: (phone: string, otp: string, purpose?: string) => Promise<{ success: boolean; isNewUser?: boolean; error?: string }>;
  register: (phone: string, fullName: string, role: UserRole, languagePreference?: Language) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  switchRole: (newRole: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const cached = localStorage.getItem('mv_user');
    return cached ? JSON.parse(cached) : null;
  });

  const [role, setRole] = useState<UserRole>(() => {
    return (localStorage.getItem('mv_role') as UserRole) || 'PATIENT';
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('mv_token');
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check session on load
    const verifySession = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const res = await fetch('/api/v1/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          setRole(data.user.role);
          localStorage.setItem('mv_user', JSON.stringify(data.user));
          localStorage.setItem('mv_role', data.user.role);
        } else {
          // Token expired
          setUser(null);
          setToken(null);
          localStorage.removeItem('mv_token');
          localStorage.removeItem('mv_user');
        }
      } catch (e) {
        console.warn('Session verification error:', e);
      } finally {
        setIsLoading(false);
      }
    };

    verifySession();
  }, [token]);

  const sendOtp = async (phone: string, purpose = 'LOGIN') => {
    try {
      const res = await fetch('/api/v1/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, purpose }),
      });
      const data = await res.json();
      return data;
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  };

  const verifyOtp = async (phone: string, otp: string, purpose = 'LOGIN') => {
    try {
      const res = await fetch('/api/v1/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp, purpose }),
      });
      const data = await res.json();
      if (data.success && data.token) {
        setToken(data.token);
        setUser(data.user);
        setRole(data.user.role);
        localStorage.setItem('mv_token', data.token);
        localStorage.setItem('mv_user', JSON.stringify(data.user));
        localStorage.setItem('mv_role', data.user.role);
      }
      return data;
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  };

  const register = async (phone: string, fullName: string, targetRole: UserRole, languagePreference: Language = 'en') => {
    try {
      const res = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, fullName, role: targetRole, languagePreference }),
      });
      const data = await res.json();
      if (data.success && data.token) {
        setToken(data.token);
        setUser(data.user);
        setRole(data.user.role);
        localStorage.setItem('mv_token', data.token);
        localStorage.setItem('mv_user', JSON.stringify(data.user));
        localStorage.setItem('mv_role', data.user.role);
      }
      return data;
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await fetch('/api/v1/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch (e) {
      console.warn('Logout error:', e);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('mv_token');
      localStorage.removeItem('mv_user');
    }
  };

  const switchRole = (newRole: UserRole) => {
    setRole(newRole);
    localStorage.setItem('mv_role', newRole);
    if (user) {
      const updated = { ...user, role: newRole };
      setUser(updated);
      localStorage.setItem('mv_user', JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        token,
        isLoading,
        sendOtp,
        verifyOtp,
        register,
        logout,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
