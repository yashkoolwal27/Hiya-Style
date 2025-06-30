
'use client';

import type { User } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { auth, db } from '@/lib/firebase';
import { 
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithRedirect,
  signOut, 
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  type User as FirebaseUser,
  getRedirectResult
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

const ADMIN_EMAIL = 'Yashkoolwal001@gmail.com'; // Updated Admin Email

const saveUserToFirestore = async (firebaseUser: FirebaseUser) => {
  if (!firebaseUser) return;
  const userRef = doc(db, "users", firebaseUser.uid);
  const isAdmin = firebaseUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
  try {
    await setDoc(userRef, {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
      photoURL: firebaseUser.photoURL,
      emailVerified: firebaseUser.emailVerified,
      isAdmin: isAdmin,
    }, { merge: true });
  } catch (error) {
    console.error("Error saving user to Firestore:", error);
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const { toast } = useToast();

  // This effect runs once on mount to check for redirect errors.
  // The successful login is handled by onAuthStateChanged.
  useEffect(() => {
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          // A user has just signed in via redirect.
          // onAuthStateChanged below will handle setting the user data and state.
          toast({
            title: "Login Successful",
            description: `Welcome, ${result.user.displayName || 'friend'}!`,
          });
        }
      })
      .catch((error) => {
        console.error("Firebase Redirect Result Error:", error);
        let userFriendlyMessage = "An unexpected error occurred during sign-in.";
        if (error.code === 'auth/account-exists-with-different-credential') {
          userFriendlyMessage = "An account already exists with this email, but using a different sign-in method. Please sign in with your original method.";
        } else {
          userFriendlyMessage = error.message || userFriendlyMessage;
        }
        toast({
          title: "Sign-In Failed",
          description: userFriendlyMessage,
          variant: "destructive",
        });
      });
  }, [toast]);

  // This effect listens for all auth state changes.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        await saveUserToFirestore(firebaseUser); // Save/update user in Firestore
        const isAdmin = firebaseUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
        const appUser: User = {
          id: firebaseUser.uid,
          email: firebaseUser.email || 'No email',
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
          isAdmin,
          photoURL: firebaseUser.photoURL,
          emailVerified: firebaseUser.emailVerified,
        };
        setUser(appUser);
      } else {
        setUser(null);
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    setLoadingAuth(true);
    await signInWithRedirect(auth, provider).catch((error) => {
        console.error("Google Sign-In Redirect Initiation Error:", error);
        toast({
            title: "Sign-In Error",
            description: "Could not initiate Google sign-in. Please try again.",
            variant: "destructive",
        });
        setLoadingAuth(false);
    });
  };

  const signInWithFacebook = async () => {
    const provider = new FacebookAuthProvider();
    setLoadingAuth(true);
    await signInWithRedirect(auth, provider).catch((error: any) => {
      console.error("Facebook Sign-In Error:", error);
      toast({
        title: "Sign-In Error",
        description: error.message || "Could not sign in with Facebook. Ensure it's enabled in Firebase.",
        variant: "destructive",
      });
      setLoadingAuth(false);
    });
  };

  const signInWithEmail = async (email: string, password: string) => {
    setLoadingAuth(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      console.error("Email Sign-In Error:", error);
      let userFriendlyMessage = "Invalid email or password. Please try again.";
      toast({
        title: "Sign-In Error",
        description: userFriendlyMessage,
        variant: "destructive",
      });
      setLoadingAuth(false);
    }
  };

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    setLoadingAuth(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      await sendEmailVerification(userCredential.user);
      toast({ 
        title: "Sign-Up Successful!", 
        description: `Welcome, ${name}! A verification email has been sent.`,
      });
    } catch (error: any) {
      console.error("Email Sign-Up Error:", error);
      let userFriendlyMessage = "Could not create account.";
      if (error.code === 'auth/email-already-in-use') {
        userFriendlyMessage = "This email address is already in use.";
      } else if (error.code === 'auth/weak-password') {
        userFriendlyMessage = "The password is too weak. Please use at least 6 characters.";
      }
      toast({
        title: "Sign-Up Error",
        description: userFriendlyMessage,
        variant: "destructive",
      });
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
