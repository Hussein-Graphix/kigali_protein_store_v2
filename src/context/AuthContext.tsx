import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  phoneNumber: string;
  location: string;
  emailNotifications: boolean;
  profileSettingsAvailable: boolean;
  locationAvailable: boolean;
  avatarPath: string | null;
  avatarUrl: string | null;
  avatarAvailable: boolean;
}

interface AuthResult {
  success: boolean;
  message?: string;
}

export interface ProfileSettings {
  name: string;
  phoneNumber: string;
  location: string;
  emailNotifications: boolean;
}

interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  role: 'customer' | 'admin';
  phone_number: string | null;
  email_notifications: boolean;
  location?: string | null;
}

const isMissingProfileSettingsSchema = (error: { code?: string; message: string }) => {
  const message = error.message.toLowerCase();
  const missingSettingsColumn = [
    'phone_number',
    'email_notifications',
    'location',
  ].some((column) => message.includes(column));
  return missingSettingsColumn && (
    error.code === '42703'
    || error.code === 'PGRST204'
    || message.includes('does not exist')
    || message.includes('schema cache')
  );
};

const isMissingAvatarSchema = (error: { code?: string; message: string }) => {
  const message = error.message.toLowerCase();
  return message.includes('avatar_path') && (
    error.code === '42703'
    || error.code === 'PGRST204'
    || message.includes('does not exist')
    || message.includes('schema cache')
  );
};

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (name: string, email: string, password: string) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (password: string, currentPassword?: string) => Promise<AuthResult>;
  updateProfile: (settings: ProfileSettings) => Promise<AuthResult>;
  updateAvatar: (avatarPath: string | null) => Promise<AuthResult>;
  logout: () => Promise<AuthResult>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const getProfile = async (authUser: SupabaseUser): Promise<User> => {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role')
    .eq('id', authUser.id)
    .single();

  if (error) throw new Error(`Could not load your account profile: ${error.message}`);
  if (data.role !== 'customer' && data.role !== 'admin') {
    throw new Error('Your account has an invalid role. Contact the store administrator.');
  }

  const { data: settings, error: settingsError } = await supabase
    .from('profiles')
    .select('phone_number, email_notifications')
    .eq('id', authUser.id)
    .single();
  if (settingsError && !isMissingProfileSettingsSchema(settingsError)) {
    throw new Error(`Could not load your account settings: ${settingsError.message}`);
  }

  let location = '';
  let locationAvailable = false;
  if (!settingsError) {
    const { data: locationData, error: locationError } = await supabase
      .from('profiles')
      .select('location')
      .eq('id', authUser.id)
      .single();
    if (locationError && !isMissingProfileSettingsSchema(locationError)) {
      throw new Error(`Could not load your account location: ${locationError.message}`);
    }
    if (!locationError) {
      location = locationData.location || '';
      locationAvailable = true;
    }
  }

  const { data: avatarData, error: avatarError } = await supabase
    .from('profiles')
    .select('avatar_path')
    .eq('id', authUser.id)
    .single();
  if (avatarError && !isMissingAvatarSchema(avatarError)) {
    throw new Error(`Could not load your profile picture: ${avatarError.message}`);
  }
  const avatarPath = avatarData?.avatar_path || null;

  return {
    id: data.id,
    name: data.full_name,
    email: data.email,
    role: data.role,
    phoneNumber: settings?.phone_number || '',
    location,
    emailNotifications: settings?.email_notifications || false,
    profileSettingsAvailable: !settingsError,
    locationAvailable,
    avatarPath,
    avatarUrl: avatarPath ? supabase.storage.from('profile-avatars').getPublicUrl(avatarPath).data.publicUrl : null,
    avatarAvailable: !avatarError,
  };
};

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'An unexpected authentication error occurred.';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setLoading(false);
      return;
    }

    let active = true;

    const applySession = async (sessionUser: SupabaseUser | null) => {
      if (!sessionUser) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const profile = await getProfile(sessionUser);
        if (active) {
          setUser(profile);
          setErrorMessage(null);
        }
      } catch (error) {
        const { error: signOutError } = await client.auth.signOut();
        if (active) {
          setUser(null);
          const message = getErrorMessage(error);
          setErrorMessage(signOutError ? `${message} Sign-out also failed: ${signOutError.message}` : message);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void client.auth.getSession().then(({ data, error }) => {
      if (error) {
        if (active) {
          setErrorMessage(`Could not restore your session: ${error.message}`);
          setLoading(false);
        }
        return;
      }
      return applySession(data.session?.user || null);
    }).catch((error: unknown) => {
      if (active) {
        setErrorMessage(getErrorMessage(error));
        setLoading(false);
      }
    });

    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      queueMicrotask(() => {
        void applySession(session?.user || null);
      });
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) {
      return { success: false, message: 'Admin/customer login is unavailable until Supabase is configured.' };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { success: false, message: error.message };
    if (!data.user) return { success: false, message: 'Authentication returned no user.' };

    try {
      const profile = await getProfile(data.user);
      setUser(profile);
      setErrorMessage(null);
      return { success: true };
    } catch (profileError) {
      const { error: signOutError } = await supabase.auth.signOut();
      const message = getErrorMessage(profileError);
      return {
        success: false,
        message: signOutError ? `${message} Sign-out also failed: ${signOutError.message}` : message,
      };
    }
  };

  const register = async (name: string, email: string, password: string): Promise<AuthResult> => {
    if (!supabase) {
      return { success: false, message: 'Account registration is unavailable until Supabase is configured.' };
    }

    const trimmedName = name.trim();
    if (!trimmedName) return { success: false, message: 'Please enter your name.' };
    if (password.length < 6) return { success: false, message: 'Password must contain at least 6 characters.' };

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: trimmedName } },
    });
    if (error) return { success: false, message: error.message };
    if (!data.session || !data.user) {
      return { success: true, message: 'Check your email to confirm your account, then sign in.' };
    }

    try {
      const profile = await getProfile(data.user);
      setUser(profile);
      setErrorMessage(null);
      return { success: true };
    } catch (profileError) {
      const { error: signOutError } = await supabase.auth.signOut();
      const message = getErrorMessage(profileError);
      return {
        success: false,
        message: signOutError ? `${message} Sign-out also failed: ${signOutError.message}` : message,
      };
    }
  };

  const requestPasswordReset = async (email: string): Promise<AuthResult> => {
    if (!supabase) {
      return { success: false, message: 'Password recovery is unavailable until Supabase is configured.' };
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) return { success: false, message: 'Enter the email address for your account.' };

    const redirectTo = new URL('/account?resetPassword=true', window.location.origin).toString();
    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, { redirectTo });
    if (error) return { success: false, message: error.message };
    return { success: true, message: 'If an account exists for that email, a password reset link is on its way.' };
  };

  const updatePassword = async (password: string, currentPassword?: string): Promise<AuthResult> => {
    if (!supabase) {
      return { success: false, message: 'Password updates are unavailable until Supabase is configured.' };
    }
    if (password.length < 6) return { success: false, message: 'Password must contain at least 6 characters.' };

    if (currentPassword) {
      if (!user?.email) return { success: false, message: 'Sign in again before changing your password.' };
      const { data, error } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (error) return { success: false, message: `Current password is incorrect: ${error.message}` };
      if (data.user?.id !== user.id) {
        return { success: false, message: 'The current password did not authenticate this account.' };
      }
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { success: false, message: error.message };
    setErrorMessage(null);
    return { success: true };
  };

  const updateAvatar = async (avatarPath: string | null): Promise<AuthResult> => {
    if (!supabase || !user) {
      return { success: false, message: 'Sign in before updating your profile picture.' };
    }
    if (!user.avatarAvailable) {
      return { success: false, message: 'Profile pictures are unavailable until the latest Supabase migration is applied.' };
    }
    if (avatarPath && (
      !avatarPath.startsWith(`${user.id}/`)
      || avatarPath.length > 160
      || avatarPath.includes('..')
    )) {
      return { success: false, message: 'The profile picture path is invalid.' };
    }

    const { error } = await supabase.rpc('update_my_avatar', { p_avatar_path: avatarPath });
    if (error) return { success: false, message: `Could not save your profile picture: ${error.message}` };

    setUser({
      ...user,
      avatarPath,
      avatarUrl: avatarPath
        ? supabase.storage.from('profile-avatars').getPublicUrl(avatarPath).data.publicUrl
        : null,
    });
    setErrorMessage(null);
    return { success: true };
  };

  const updateProfile = async (settings: ProfileSettings): Promise<AuthResult> => {
    if (!supabase || !user) {
      return { success: false, message: 'Sign in before updating your account settings.' };
    }
    if (!user.profileSettingsAvailable) {
      return {
        success: false,
        message: 'Account settings are unavailable until the latest Supabase profile migration is applied.',
      };
    }

    const name = settings.name.trim();
    const phoneNumber = settings.phoneNumber.trim();
    const location = settings.location.trim();
    if (!name) return { success: false, message: 'Please enter your name.' };
    if (phoneNumber.length > 40) return { success: false, message: 'Phone number must be 40 characters or fewer.' };
    if (location.length > 240) return { success: false, message: 'Location must be 240 characters or fewer.' };

    const profileUpdate = user.locationAvailable
      ? supabase.rpc('update_my_profile', {
        p_full_name: name,
        p_phone_number: phoneNumber || null,
        p_email_notifications: settings.emailNotifications,
        p_location: location || null,
      })
      : supabase.rpc('update_my_profile', {
        p_full_name: name,
        p_phone_number: phoneNumber || null,
        p_email_notifications: settings.emailNotifications,
      });
    const { data: rowData, error } = await profileUpdate.single();

    if (error) return { success: false, message: `Could not save your account settings: ${error.message}` };
    const data = rowData as ProfileRow | null;
    if (!data) return { success: false, message: 'The server did not return the saved account settings.' };
    if (data.role !== 'customer' && data.role !== 'admin') {
      return { success: false, message: 'Your account has an invalid role. Contact the store administrator.' };
    }

    setUser({
      id: data.id,
      name: data.full_name,
      email: data.email,
      role: data.role,
      phoneNumber: data.phone_number || '',
      location: data.location || '',
      emailNotifications: data.email_notifications,
      profileSettingsAvailable: true,
      locationAvailable: user.locationAvailable,
      avatarPath: user.avatarPath,
      avatarUrl: user.avatarUrl,
      avatarAvailable: user.avatarAvailable,
    });
    setErrorMessage(null);
    return { success: true };
  };

  const logout = async (): Promise<AuthResult> => {
    if (!supabase) {
      setUser(null);
      return { success: true };
    }

    const { error } = await supabase.auth.signOut();
    if (error) return { success: false, message: error.message };
    setUser(null);
    setErrorMessage(null);
    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error: errorMessage,
        login,
        register,
        requestPasswordReset,
        updatePassword,
        updateProfile,
        updateAvatar,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
