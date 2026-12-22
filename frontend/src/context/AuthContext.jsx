import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  getMeRequest,
  loginRequest,
  logoutRequest,
  refreshTokenRequest,
} from '../services/authService';

export const AuthContext = createContext(null);

// Proactive refresh: refresh access token 5 minutes before its 15-minute expiry
const PROACTIVE_REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refreshTimer = useRef(null);

  const clearRefreshTimer = useCallback(() => {
    if (refreshTimer.current) {
      clearInterval(refreshTimer.current);
      refreshTimer.current = null;
    }
  }, []);

  const startRefreshTimer = useCallback(() => {
    clearRefreshTimer();
    if (user) {
      refreshTimer.current = setInterval(async () => {
        try {
          await refreshTokenRequest();
        } catch {
          // If proactive refresh fails, the response interceptor will
          // handle it on the next authenticated request. If it keeps
          // failing, the user will be logged out on next 401.
        }
      }, PROACTIVE_REFRESH_INTERVAL_MS);
    }
  }, [user, clearRefreshTimer]);

  const checkSession = useCallback(async () => {
    setIsLoading(true);
    try {
      const currentUser = await getMeRequest();
      setUser(currentUser);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    startRefreshTimer();
    return clearRefreshTimer;
  }, [startRefreshTimer, clearRefreshTimer]);

  const login = useCallback(async (credentials) => {
    const loggedInUser = await loginRequest(credentials);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const logout = useCallback(async () => {
    clearRefreshTimer();
    try {
      await logoutRequest();
    } finally {
      setUser(null);
      setIsRefreshing(false);
    }
  }, [clearRefreshTimer]);

  const refreshSession = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const currentUser = await getMeRequest();
      setUser(currentUser);
      return currentUser;
    } catch {
      // If /auth/me fails with 401, the axios interceptor will
      // automatically attempt /auth/refresh and retry.
      // We just need to trigger a fresh check.
      try {
        const currentUser = await getMeRequest();
        setUser(currentUser);
        return currentUser;
      } catch {
        setUser(null);
        return null;
      }
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      isRefreshing,
      login,
      logout,
      refreshSession,
    }),
    [user, isLoading, isRefreshing, login, logout, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
