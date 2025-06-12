
'use client';

import type { User } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { auth, db } from '@/lib/firebase';
import { 
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  type User as FirebaseUser 
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

interface AuthContextType {
  user: User | null;
  signInWithGoogle: () => Promise<void>;
  signInWithFacebook: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, name: string) => Promise<void>;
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
      name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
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
      setLoadingAuth(true); // Ensure loadingAuth is true at the start of processing
      if (firebaseUser) {
        // It's good practice to reload the user to get the latest profile,
        // especially if updateProfile might have just been called (e.g., during signup).
        try {
          await firebaseUser.reload();
        } catch (reloadError) {
          // Non-critical error, log it but proceed. User object might be slightly stale.
          console.warn("Firebase user reload failed:", reloadError);
        }
        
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
             setUser(null); 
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
      toast({ title: "Sign-In Successful", description: `Welcome, ${result.user.displayName || result.user.email}!` });
       if (result.user.email?.toLowerCase() === ADMIN_EMAIL) {
        toast({ title: "Admin Access", description: "Admin privileges granted." });
      }
    } catch (error: any)      {
      console.error("Facebook Sign-In Error:", error);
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
      toast({ title: "Sign-In Successful", description: `Welcome back, ${result.user.displayName || result.user.email}!` });
      if (result.user.email?.toLowerCase() === ADMIN_EMAIL) {
        toast({ title: "Admin Access", description: "Admin privileges granted." });
      }
    } catch (error: any) {
      console.error("Email Sign-In Error:", error); // Logs detailed error for devs
      let userFriendlyMessage = "An unexpected error occurred. Please try again.";
      
      if (typeof error.code === 'string') {
        switch (error.code) {
          case 'auth/invalid-credential':
          case 'auth/user-not-found':
          case 'auth/wrong-password':
            userFriendlyMessage = "Invalid email or password. Please check your credentials and try again.";
            break;
          case 'auth/user-disabled':
            userFriendlyMessage = "This account has been disabled. Please contact support.";
            break;
          case 'auth/invalid-email':
            userFriendlyMessage = "The email address format is not valid. Please check and try again.";
            break;
          default:
            // For other Firebase errors, use Firebase's message if it's not too technical,
            // otherwise, our generic message is a safe fallback.
            userFriendlyMessage = error.message || "An unknown error occurred during sign-in.";
        }
      }
      
      toast({
        title: "Sign-In Error",
        description: userFriendlyMessage,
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
      if (userCredential.user) {
        await updateProfile(userCredential.user, { displayName: name });
        // Reload the user to ensure onAuthStateChanged gets the latest profile (including displayName)
        await userCredential.user.reload(); 
      }
      // onAuthStateChanged will now pick up the new user with displayName and save to Firestore.
      toast({ title: "Sign-Up Successful", description: `Welcome, ${name}! Your account has been created.` });
    } catch (error: any) {
      console.error("Email Sign-Up Error:", error);
      let userFriendlyMessage = "Could not create account. Please try again.";
       if (typeof error.code === 'string') {
        switch (error.code) {
          case 'auth/email-already-in-use':
            userFriendlyMessage = "This email address is already in use by another account.";
            break;
          case 'auth/invalid-email':
            userFriendlyMessage = "The email address format is not valid. Please check and try again.";
            break;
          case 'auth/weak-password':
            userFriendlyMessage = "The password is too weak. It should be at least 6 characters.";
            break;
          default:
            userFriendlyMessage = error.message || "An unknown error occurred during sign-up.";
        }
      }
      toast({
        title: "Sign-Up Error",
        description: userFriendlyMessage,
        variant: "destructive",
      });
    } finally {
      setLoadingAuth(false);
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

