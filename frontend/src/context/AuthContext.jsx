import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();
const TOKEN_KEY = 'fluorain_auth_token';
const USER_KEY = 'fluorain_auth_user';
const DEFAULT_PRIVACY_SETTINGS = {
  maskIdentityInCommunity: true,
  autoPurgeChatAfterSession: false,
  shareEmotionalLogWithTherapist: true,
};

const saveSession = (token, user) => {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
};

const readSavedUser = () => {
  if (!sessionStorage.getItem(TOKEN_KEY)) return null;
  try {
    return JSON.parse(sessionStorage.getItem(USER_KEY));
  } catch {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    return null;
  }
};

const readApiResult = async (response) => {
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'The server could not complete the request.');
  return result;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(readSavedUser);
  const [authReady, setAuthReady] = useState(() => !sessionStorage.getItem(TOKEN_KEY));

  useEffect(() => {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) return;
    let cancelled = false;
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(readApiResult)
      .then(({ user }) => {
        if (!cancelled) {
          const savedUser = readSavedUser();
          const savedId = savedUser?.id ?? savedUser?._id;
          const userId = user.id ?? user._id;
          const restoredUser = savedId && savedId === userId
            ? { ...user, privacySettings: { ...user.privacySettings, ...savedUser.privacySettings } }
            : user;
          sessionStorage.setItem(USER_KEY, JSON.stringify(restoredUser));
          setCurrentUser(restoredUser);
        }
      })
      .catch(() => {
        if (!cancelled) {
          sessionStorage.removeItem(TOKEN_KEY);
          sessionStorage.removeItem(USER_KEY);
          setCurrentUser(null);
        }
      })
      .finally(() => { if (!cancelled) setAuthReady(true); });
    return () => { cancelled = true; };
  }, []);

  const login = async (email, password, role) => {
    try {
      const result = await readApiResult(await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, role })
      }));
      saveSession(result.token, result.user);
      setCurrentUser(result.user);
      setAuthReady(true);
      return {
        success: true,
        user: result.user,
        targetDashboard: result.user.role === 'admin' ? 'admin' : result.user.role === 'doctor' ? 'consultant' : 'patient'
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const register = async (userData) => {
    try {
      const result = await readApiResult(await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      }));
      saveSession(result.token, result.user);
      setCurrentUser(result.user);
      setAuthReady(true);
      return {
        success: true,
        user: result.user,
        targetDashboard: result.user.role === 'doctor' ? 'consultant' : 'patient'
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  };

  const toggleAnonymousMode = () => {
    if (!currentUser) return;
    setCurrentUser((prev) => ({ ...prev, isAnonymous: !prev.isAnonymous }));
  };

  const updateProfile = (updates) => {
    if (!currentUser) return;
    setCurrentUser((prev) => {
      const updated = { ...prev, ...updates };
      sessionStorage.setItem(USER_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const updatePrivacySettings = (updates) => {
    setCurrentUser((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        privacySettings: { ...DEFAULT_PRIVACY_SETTINGS, ...prev.privacySettings, ...updates },
      };
      sessionStorage.setItem(USER_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const regenerateAlias = () => {
    if (!currentUser) return;
    const prefixes = ['Calm', 'Gentle', 'Quiet', 'Serene', 'Peaceful', 'Mindful', 'Himalayan', 'Trisuli', 'Lumbini'];
    const nouns = ['Breeze', 'River', 'Forest', 'Sparrow', 'Pahad', 'Sky', 'Lotus', 'Fern', 'Valley'];
    const newAlias = `${prefixes[Math.floor(Math.random() * prefixes.length)]}${nouns[Math.floor(Math.random() * nouns.length)]}${Math.floor(10 + Math.random() * 90)}`;
    updateProfile({ anonymousAlias: newAlias, avatarInitials: newAlias.substring(0, 2).toUpperCase() });
  };

  const activeUser = {
    ...(currentUser || { id: 'guest', fullName: 'Guest Visitor', role: 'guest', isAnonymous: true, avatarInitials: 'GV' }),
    privacySettings: { ...DEFAULT_PRIVACY_SETTINGS, ...currentUser?.privacySettings },
  };
  const isAnonymous = currentUser ? Boolean(currentUser.isAnonymous) : true;
  const activeDisplayName = currentUser
    ? (currentUser.isAnonymous ? currentUser.anonymousAlias : currentUser.fullName)
    : 'Guest Visitor';
  const activeInitials = currentUser
    ? (currentUser.avatarInitials || currentUser.fullName?.substring(0, 2).toUpperCase() || 'US')
    : 'GV';

  return (
    <AuthContext.Provider value={{
      currentUser,
      user: activeUser,
      isAuthenticated: Boolean(currentUser),
      authReady,
      authToken: sessionStorage.getItem(TOKEN_KEY),
      role: currentUser?.role || null,
      login,
      register,
      logout,
      isAnonymous,
      toggleAnonymousMode,
      updateProfile,
      updatePrivacySettings,
      regenerateAlias,
      activeDisplayName,
      activeInitials,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
