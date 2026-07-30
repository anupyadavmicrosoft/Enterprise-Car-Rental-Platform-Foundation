import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthSession, AccountStatus } from '../types/user';
import { USER_ROLES } from '../constants/roles';
import { getAuthCookie, setAuthCookies, clearAuthCookies, supabaseAuthClient } from '../supabase/auth';

export interface AuthContextType {
  user: User | null;
  session: AuthSession | null;
  role: USER_ROLES;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (roleOrSession?: USER_ROLES | any, sessionObj?: any) => void;
  logout: () => Promise<void>;
  refreshSession: () => Promise<AuthSession | null>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  setSession: React.Dispatch<React.SetStateAction<AuthSession | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const restoreSession = async () => {
    setIsLoading(true);
    try {
      const cookieToken = getAuthCookie('enterprise_auth_token');
      const cookieRole = getAuthCookie('enterprise_user_role') as USER_ROLES;
      const localToken = localStorage.getItem('drivex_auth_token');
      const localUserStr = localStorage.getItem('drivex_user');

      const token = cookieToken || localToken;

      if (token) {
        try {
          const res = await fetch('/api/v1/auth/session', {
            headers: { Authorization: `Bearer ${token}` },
          });
          const json = await res.json();
          if (res.ok && json.success && json.data) {
            setUser(json.data.user);
            setSession(json.data);
            setIsLoading(false);
            return;
          }
        } catch (e) {
          console.warn('Backend session check error, using fallback token restoration', e);
        }

        let restoredUser: User | null = null;
        if (localUserStr) {
          try {
            restoredUser = JSON.parse(localUserStr);
          } catch {}
        }

        if (!restoredUser || restoredUser.id === 'usr_customer' || restoredUser.id === 'demo_customer' || restoredUser.id === 'mock_customer') {
          const role = cookieRole || (token.includes('admin') ? USER_ROLES.ADMIN : USER_ROLES.CUSTOMER);
          const isSystemAdmin = role === USER_ROLES.ADMIN;
          restoredUser = {
            id: isSystemAdmin ? 'usr_admin' : 'usr_cust_1',
            email: isSystemAdmin ? 'admin@enterprise.com' : 'alexander.wright@luxury-client.com',
            role,
            status: AccountStatus.ACTIVE,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
        }

        setUser(restoredUser);
        setSession({
          user: restoredUser,
          token,
          expiresAt: Date.now() + 86400 * 1000,
        });
      } else {
        setUser(null);
        setSession(null);
      }
    } catch (err) {
      console.error('Session restoration error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    restoreSession();

    const handleStorageChange = () => restoreSession();
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('drivex_auth_change', handleStorageChange);

    const { data: authListener } = supabaseAuthClient.auth.onAuthStateChange(async (_event, sbSession) => {
      if (sbSession?.user) {
        const userEmail = sbSession.user.email || '';
        const role = userEmail.includes('admin') ? USER_ROLES.ADMIN : USER_ROLES.CUSTOMER;
        const activeUser: User = {
          id: sbSession.user.id,
          email: userEmail,
          role,
          status: AccountStatus.ACTIVE,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        setUser(activeUser);
        setSession({
          user: activeUser,
          token: sbSession.access_token,
          expiresAt: (sbSession.expires_at || 0) * 1000,
        });
        setAuthCookies(sbSession.access_token, sbSession.refresh_token, role);
      }
    });

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('drivex_auth_change', handleStorageChange);
      authListener.subscription.unsubscribe();
    };
  }, []);

  const login = (roleOrSession?: USER_ROLES | any, sessionData?: any) => {
    let targetRole: USER_ROLES = USER_ROLES.CUSTOMER;
    let activeUser: User | null = null;
    let token = '';

    if (typeof roleOrSession === 'string') {
      targetRole = roleOrSession as USER_ROLES;
    } else if (roleOrSession && typeof roleOrSession === 'object') {
      activeUser = roleOrSession.user || null;
      token = roleOrSession.token || '';
      targetRole = activeUser?.role || USER_ROLES.CUSTOMER;
    }

    if (sessionData?.user) {
      activeUser = sessionData.user;
      token = sessionData.token || token;
    }

    if (!token) {
      token = `bearer_jwt_${targetRole.toLowerCase()}_${Date.now()}`;
    }

    if (!activeUser || activeUser.id === 'usr_customer' || activeUser.id === 'demo_customer' || activeUser.id === 'mock_customer') {
      const isSystemAdmin = targetRole === USER_ROLES.ADMIN;
      activeUser = {
        id: isSystemAdmin ? 'usr_admin' : 'usr_cust_1',
        email: isSystemAdmin ? 'admin@enterprise.com' : 'alexander.wright@luxury-client.com',
        role: targetRole,
        status: AccountStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }

    setUser(activeUser);
    const newSession: AuthSession = {
      user: activeUser,
      token,
      expiresAt: Date.now() + 86400 * 1000,
    };
    setSession(newSession);

    localStorage.setItem('drivex_auth_token', token);
    localStorage.setItem('drivex_user', JSON.stringify(activeUser));
    setAuthCookies(token, undefined, activeUser.role, true);

    window.dispatchEvent(new Event('drivex_auth_change'));
  };

  const logout = async () => {
    try {
      const token = session?.token || getAuthCookie('enterprise_auth_token');
      if (token) {
        await fetch('/api/v1/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => {});
      }
      await supabaseAuthClient.auth.signOut().catch(() => {});
    } catch (e) {
      console.warn('Logout request failed:', e);
    } finally {
      localStorage.removeItem('drivex_auth_token');
      localStorage.removeItem('drivex_user');
      clearAuthCookies();
      setUser(null);
      setSession(null);
      window.dispatchEvent(new Event('drivex_auth_change'));
    }
  };

  const refreshSession = async (): Promise<AuthSession | null> => {
    try {
      const refreshToken = getAuthCookie('enterprise_refresh_token') || session?.refreshToken;
      if (!refreshToken) return null;

      const res = await fetch('/api/v1/auth/refresh-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setUser(json.data.user);
        setSession(json.data);
        setAuthCookies(json.data.token, json.data.refreshToken, json.data.user.role);
        return json.data;
      }
    } catch (err) {
      console.error('Failed to refresh session', err);
    }
    return null;
  };

  const role = user?.role || USER_ROLES.GUEST;
  const isAuthenticated = !!user && role !== USER_ROLES.GUEST;

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        role,
        isAuthenticated,
        isLoading,
        login,
        logout,
        refreshSession,
        setUser,
        setSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuthContext(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
