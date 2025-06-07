
'use client';

import type { User } from '@/types';
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  login: (email: string, name: string) => void;
  logout: () => void;
  signup: (email: string, name: string, pass: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL = 'admin@example.com'; // Define admin email

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const { toast } = useToast();

  const login = (email: string, name: string) => {
    const isAdmin = email.toLowerCase() === ADMIN_EMAIL;
    const mockUser: User = { 
      id: 'mock-user-id-' + Math.random().toString(36).substring(7), 
      email, 
      name, 
      isAdmin 
    };
    setUser(mockUser);
    toast({ title: "Login Successful", description: `Welcome back, ${name}!` });
    if (isAdmin) {
      toast({ title: "Admin Access", description: "Admin privileges granted.", variant: "default" });
    }
  };

  const logout = () => {
    setUser(null);
    toast({ title: "Logged Out", description: "You have been successfully logged out." });
  };
  
  const signup = (email: string, name: string, pass: string) => {
    const isAdmin = email.toLowerCase() === ADMIN_EMAIL; // Also allow admin signup for testing
    const mockUser: User = { 
      id: 'new-mock-user-id-' + Math.random().toString(36).substring(7), 
      email, 
      name, 
      isAdmin 
    };
    setUser(mockUser);
    toast({ title: "Signup Successful", description: `Welcome, ${name}! Your account has been created.` });
     if (isAdmin) {
      toast({ title: "Admin Access", description: "Admin privileges granted on signup.", variant: "default" });
    }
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
