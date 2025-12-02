import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, AuthState } from '../types';
import { useData } from './DataContext';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  signup: (user: Omit<User, 'id' | 'isApproved'>, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const { users, registerUser } = useData();

  useEffect(() => {
    const storedUser = localStorage.getItem('br_active_user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
    }
  }, []);

  const login = async (email: string, pass: string): Promise<{ success: boolean; message?: string }> => {
    const foundUser = users.find(u => u.email === email);
    
    if (foundUser) {
      // Check password using the data in INITIAL_USERS or signed up users
      // For signed up users, password might not be persisted in localStorage 'br_users' safely in a real app,
      // but here we check against the provided password or a fallback.
      
      const isPasswordValid = foundUser.password ? foundUser.password === pass : (pass === 'password'); // Fallback for simple demo users

      if (isPasswordValid) {
        if (!foundUser.isApproved) {
          return { success: false, message: 'Account pending Admin approval. Please contact the Team Principal.' };
        }

        setUser(foundUser);
        localStorage.setItem('br_active_user', JSON.stringify(foundUser));
        return { success: true };
      }
    }
    return { success: false, message: 'Invalid credentials.' };
  };

  const signup = async (newUser: Omit<User, 'id' | 'isApproved'>, password: string): Promise<boolean> => {
    const id = `user-${Date.now()}`;
    const userWithId: User = { 
      ...newUser, 
      id,
      password, // Store password for mock auth
      isApproved: false // Default to false, requires admin approval
    };
    
    registerUser(userWithId);
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('br_active_user');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};