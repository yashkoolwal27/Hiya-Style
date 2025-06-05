
'use client';

import type { User } from '@/types';
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  login: (email: string, name: string) => void;
  logout: () => void;
  signup: (email: string, name: string, pass: string) => void; // Added pass for realism, though not used in mock
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const { toast } = useToast();

  const login = (email: string, name: string) => {
    // In a real app, this would involve an API call
    const mockUser: User = { id: 'mock-user-id', email, name };
    setUser(mockUser);
    toast({ title: "Login Successful", description: `Welcome back, ${name}!` });
  };

  const logout = () => {
    setUser(null);
    toast({ title: "Logged Out", description: "You have been successfully logged out." });
  };
  
  const signup = (email: string, name: string, pass: string) => {
    // Mock signup, in real app, create user then login
    const mockUser: User = { id: 'new-mock-user-id', email, name };
    setUser(mockUser);
    toast({ title: "Signup Successful", description: `Welcome, ${name}! Your account has been created.` });
  };


  return (
    <AuthContext.Provider value={{ user, login, logout, signup }}>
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
