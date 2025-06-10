
'use client';

import type { User } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { auth, db } from '@/lib/firebase';
import { 
  GoogleAuthProvider,
  FacebookAuthProvider, // Added
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  createUserWithEmailAndPassword, // Added
  signInWithEmailAndPassword, // Added
  updateProfile, // Added
  type User as FirebaseUser 
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

interface AuthContextType {
  user: User | null;
  signInWithGoogle: () => Promise<void>;
  signInWithFacebook: () => Promise<void>; // Added
  signInWithEmail: (email: string, password: string) => Promise<void>; // Added
  signUpWithEmail: (email: string, password: string, name: string) => Promise<void>; // Added
  logout: () => Promise<void>;
  loadingAuth: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL = 'admin@example.com';

const saveUserToFirestore = async (firebaseUser: FirebaseUser) => {
  if (!firebaseUser) return;
  const userRef = doc(db, "users", firebaseUser.uid);
  try {
    await setDoc(userRef, {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User', // Fallback for name
      photoURL: firebaseUser.photoURL,
    }, { merge: true });
  } catch (error) {
    console.error("Error saving user to Firestore:", error);
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        // Ensure profile data is as up-to-date as possible before saving to Firestore
        // This helps if updateProfile was just called in a signup flow.
        await firebaseUser.reload(); 
        const refreshedFirebaseUser = auth.currentUser; // Get the potentially updated user

        if (refreshedFirebaseUser) {
            await saveUserToFirestore(refreshedFirebaseUser);
            const isAdmin = refreshedFirebaseUser.email?.toLowerCase() === ADMIN_EMAIL;
            const appUser: User = {
              id: refreshedFirebaseUser.uid,
              email: refreshedFirebaseUser.email || 'No email',
              name: refreshedFirebaseUser.displayName || refreshedFirebaseUser.email?.split('@')[0] || 'User',
              isAdmin,
              photoURL: refreshedFirebaseUser.photoURL,
            };
            setUser(appUser);
        } else {
             setUser(null); // Should not happen if firebaseUser is not null, but good for safety
        }
      } else {
        setUser(null);
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      setLoadingAuth(true);
      const result = await signInWithPopup(auth, provider);
      // onAuthStateChanged will handle user state update and Firestore save
      toast({ title: "Sign-In Successful", description: `Welcome, ${result.user.displayName || result.user.email}!` });
      if (result.user.email?.toLowerCase() === ADMIN_EMAIL) {
        toast({ title: "Admin Access", description: "Admin privileges granted." });
      }
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      toast({
        title: "Sign-In Error",
        description: error.message || "Could not sign in with Google. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingAuth(false);
    }
  };

  const signInWithFacebook = async () => {
    const provider = new FacebookAuthProvider();
    try {
      setLoadingAuth(true);
      const result = await signInWithPopup(auth, provider);
      // onAuthStateChanged will handle user state update and Firestore save
      toast({ title: "Sign-In Successful", description: `Welcome, ${result.user.displayName || result.user.email}!` });
       if (result.user.email?.toLowerCase() === ADMIN_EMAIL) { // Check for admin after Facebook login too
        toast({ title: "Admin Access", description: "Admin privileges granted." });
      }
    } catch (error: any)      {
      console.error("Facebook Sign-In Error:", error);
      // Handle specific errors like account-exists-with-different-credential
      if (error.code === 'auth/account-exists-with-different-credential') {
        toast({
          title: "Sign-In Error",
          description: "An account already exists with the same email address but different sign-in credentials. Try signing in with Google or another method.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Sign-In Error",
          description: error.message || "Could not sign in with Facebook. Please try again. Ensure this provider is enabled in your Firebase console.",
          variant: "destructive",
        });
      }
    } finally {
      setLoadingAuth(false);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    try {
      setLoadingAuth(true);
      const result = await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged will handle user state update and Firestore save
      toast({ title: "Sign-In Successful", description: `Welcome back, ${result.user.displayName || result.user.email}!` });
      if (result.user.email?.toLowerCase() === ADMIN_EMAIL) {
        toast({ title: "Admin Access", description: "Admin privileges granted." });
      }
    } catch (error: any) {
      console.error("Email Sign-In Error:", error);
      toast({
        title: "Sign-In Error",
        description: error.message || "Invalid email or password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingAuth(false);
    }
  };

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    try {
      setLoadingAuth(true);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // Update Firebase Auth profile with the name
      if (userCredential.user) {
        await updateProfile(userCredential.user, { displayName: name });
      }
      // onAuthStateChanged will pick up the new user (with displayName) and save to Firestore.
      toast({ title: "Sign-Up Successful", description: `Welcome, ${name}! Your account has been created.` });
    } catch (error: any) {
      console.error("Email Sign-Up Error:", error);
      toast({
        title: "Sign-Up Error",
        description: error.message || "Could not create account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingAuth(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null); // onAuthStateChanged will also set user to null
      toast({ title: "Logged Out", description: "You have been successfully logged out." });
    } catch (error: any) {
      console.error("Sign Out Error:", error);
      toast({
        title: "Logout Error",
        description: "Could not log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <AuthContext.Provider value={{ user, signInWithGoogle, signInWithFacebook, signInWithEmail, signUpWithEmail, logout, loadingAuth }}>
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
