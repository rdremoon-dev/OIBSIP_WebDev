import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from './appContextValue';

export const AppContextProvider = ({ children }) => {
  const backendUrl =
    import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  const [isLoggedin, setIsLoggedin] = useState(false);
  const [userData, setUserData] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const api = useMemo(
    () =>
      axios.create({
        baseURL: backendUrl,
        withCredentials: true,
      }),
    [backendUrl],
  );

  const getUserData = useCallback(async () => {
    try {
      const { data } = await api.get('/api/user/data');
      if (data.success) {
        setUserData(data.userData);
      } else {
        setUserData(null);
        toast.error(data.message || 'Unable to load user profile');
      }
    } catch (error) {
      setUserData(null);
      toast.error(error.response?.data?.message || error.message);
    }
  }, [api]);

  const getAuthState = useCallback(async () => {
    try {
      const { data } = await api.post('/api/auth/is-auth');
      if (data.success) {
        setIsLoggedin(true);
        await getUserData();
      } else {
        setIsLoggedin(false);
        setUserData(null);
      }
    } catch {
      setIsLoggedin(false);
      setUserData(null);
    } finally {
      setLoadingAuth(false);
    }
  }, [api, getUserData]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      getAuthState();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [getAuthState]);

  const value = {
    api,
    backendUrl,
    isLoggedin,
    setIsLoggedin,
    userData,
    setUserData,
    loadingAuth,
    getUserData,
    getAuthState,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
