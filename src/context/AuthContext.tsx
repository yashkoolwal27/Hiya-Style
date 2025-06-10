
'use client';

import type { User } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { auth, db } from '@/lib/firebase'; // Import Firebase auth and db instance
import { 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  type User as FirebaseUser 
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore"; // Import Firestore functions

interface AuthContextType {
  user: User | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  loadingAuth: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL = 'admin@example.com';

// Helper function to save/update user data in Firestore
const saveUserToFirestore = async (firebaseUser: FirebaseUser) => {
  if (!firebaseUser) return;
  const userRef = doc(db, "users", firebaseUser.uid);
  try {
    await setDoc(userRef, {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      name: firebaseUser.displayName,
      photoURL: firebaseUser.photoURL,
      // Add other fields you want to store, e.g., lastLogin: new Date()
    }, { merge: true }); // Use merge:true to create or update without overwriting other fields
  } catch (error) {
    console.error("Error saving user to Firestore:", error);
    // Optionally, show a toast to the user or log this error more formally
  }
};


export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true); // To handle initial auth state check
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        await saveUserToFirestore(firebaseUser); // Save/update user in Firestore
        const isAdmin = firebaseUser.email?.toLowerCase() === ADMIN_EMAIL;
        const appUser: User = {
          id: firebaseUser.uid,
          email: firebaseUser.email || 'No email',
          name: firebaseUser.displayName || 'No name',
          isAdmin,
          photoURL: firebaseUser.photoURL,
        };
        setUser(appUser);
      } else {
        setUser(null);
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe(); // Cleanup subscription on unmount
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      setLoadingAuth(true); // Set loading true during sign-in process
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;
      if (firebaseUser) {
        await saveUserToFirestore(firebaseUser); // Save/update user in Firestore
        const isAdmin = firebaseUser.email?.toLowerCase() === ADMIN_EMAIL;
        const appUser: User = {
          id: firebaseUser.uid,
          email: firebaseUser.email || 'No email',
          name: firebaseUser.displayName || 'No name',
          isAdmin,
          photoURL: firebaseUser.photoURL,
        };
        setUser(appUser); // This will be set by onAuthStateChanged too, but good for immediate UI update
        toast({ title: "Sign-In Successful", description: `Welcome, ${appUser.name}!` });
        if (isAdmin) {
          toast({ title: "Admin Access", description: "Admin privileges granted." });
        }
      }
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      toast({
        title: "Sign-In Error",
        description: error.message || "Could not sign in with Google. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingAuth(false); // Ensure loading is set to false after process completes
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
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
    <AuthContext.Provider value={{ user, signInWithGoogle, logout, loadingAuth }}>
      {!loadingAuth && children}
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

