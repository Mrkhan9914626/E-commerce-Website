import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import * as api from '../services/api';

interface AdminContextType {
  isAuthenticated: boolean;
  admin: api.AdminProfile | null;
  loading: boolean;
  error: string | null;
  mustChangePassword: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider = ({ children }: { children: ReactNode }) => {
  const [admin, setAdmin] = useState<api.AdminProfile | null>(null);
  // Starts true: the route guards read this while the session check is in
  // flight, and a false here bounces an authenticated admin to /admin/login.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = admin !== null;

  const checkSession = useCallback(async () => {
    setLoading(true);
    try {
      const profile = await api.getCurrentAdmin();
      setAdmin(profile);
      setError(null);
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      await api.adminLogin({ username, password });
      await checkSession();
    } catch (err) {
      if (err instanceof api.ApiError) {
        setError(err.message);
      } else {
        setError('Login failed');
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, [checkSession]);

  const mustChangePassword = admin?.must_change_password ?? false;

  const logout = useCallback(async () => {
    await api.adminLogout();
    setAdmin(null);
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  return (
    <AdminContext.Provider
      value={{
        isAuthenticated,
        admin,
        loading,
        error,
        mustChangePassword,
        login,
        logout,
        checkSession,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdminContext = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdminContext must be used within an AdminProvider');
  }
  return context;
};
