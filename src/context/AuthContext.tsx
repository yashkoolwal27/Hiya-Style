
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
  sendEmailVerification,
  type User as FirebaseUser 
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useRouter } from 'next/navigation';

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
  try {
    await setDoc(userRef, {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
      photoURL: firebaseUser.photoURL,
      emailVerified: firebaseUser.emailVerified,
    }, { merge: true });
  } catch (error) {
    console.error("Error saving user to Firestore:", error);
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      setLoadingAuth(true);
      if (firebaseUser) {
        try {
          await firebaseUser.reload(); // Ensure local user object is up-to-date
        } catch (reloadError) {
          // This can happen if the user was deleted or network issue, log and proceed
          console.warn("Firebase user reload failed:", reloadError);
          // It's possible the user is no longer valid, auth.currentUser might be null now
        }
        
        // Re-check auth.currentUser as reload() might have invalidated it
        const refreshedFirebaseUser = auth.currentUser;

        if (refreshedFirebaseUser) {
            await saveUserToFirestore(refreshedFirebaseUser); // Save/update user in Firestore
            const isAdmin = refreshedFirebaseUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
            const appUser: User = {
              id: refreshedFirebaseUser.uid,
              email: refreshedFirebaseUser.email || 'No email', // Fallback if email is somehow null
              name: refreshedFirebaseUser.displayName || refreshedFirebaseUser.email?.split('@')[0] || 'User', // Fallback for name
              isAdmin,
              photoURL: refreshedFirebaseUser.photoURL,
              emailVerified: refreshedFirebaseUser.emailVerified,
            };
            setUser(appUser);
        } else {
             // If refreshedFirebaseUser is null after reload, treat as logged out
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
      // onAuthStateChanged will handle user state update, Firestore save and admin check
      toast({ title: "Sign-In Successful", description: `Welcome, ${result.user.displayName || result.user.email}!` });
      if (result.user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        toast({ title: "Admin Access", description: "Admin privileges granted." });
      }
      router.push('/');
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      toast({
        title: "Sign-In Error",
        description: error.message || "Could not sign in with Google. Please try again.",
        variant: "destructive",
      });
    } finally {
      // setLoadingAuth(false) is handled by onAuthStateChanged
    }
  };

  const signInWithFacebook = async () => {
    const provider = new FacebookAuthProvider();
    try {
      setLoadingAuth(true);
      const result = await signInWithPopup(auth, provider);
      // onAuthStateChanged will handle user state update, Firestore save and admin check
      toast({ title: "Sign-In Successful", description: `Welcome, ${result.user.displayName || result.user.email}!` });
       if (result.user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        toast({ title: "Admin Access", description: "Admin privileges granted." });
      }
      router.push('/');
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
      // setLoadingAuth(false) is handled by onAuthStateChanged
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    try {
      setLoadingAuth(true);
      const result = await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged will handle user state update and Firestore save
      toast({ title: "Sign-In Successful", description: `Welcome back, ${result.user.displayName || result.user.email}!` });
      if (result.user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        toast({ title: "Admin Access", description: "Admin privileges granted." });
      }
      router.push('/');
    } catch (error: any) {
      console.error("Email Sign-In Error:", error);
      let userFriendlyMessage = "An unexpected error occurred. Please try again.";
      
      if (typeof error.code === 'string') {
        switch (error.code) {
          case 'auth/invalid-credential':
          case 'auth/user-not-found': // Firebase v9+ uses invalid-credential for both
          case 'auth/wrong-password': // Firebase v9+ uses invalid-credential for both
            userFriendlyMessage = "Invalid email or password. Please check your credentials and try again.";
            break;
          case 'auth/user-disabled':
            userFriendlyMessage = "This account has been disabled. Please contact support.";
            break;
          case 'auth/invalid-email':
            userFriendlyMessage = "The email address format is not valid. Please check and try again.";
            break;
          default:
            // For other errors, use the Firebase message if available, or a generic one.
            userFriendlyMessage = error.message || "An unknown error occurred during sign-in.";
        }
      }
      
      toast({
        title: "Sign-In Error",
        description: userFriendlyMessage,
        variant: "destructive",
      });
    } finally {
      // setLoadingAuth(false) is handled by onAuthStateChanged
    }
  };

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    try {
      setLoadingAuth(true);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      if (userCredential.user) {
        await updateProfile(userCredential.user, { displayName: name });
        await sendEmailVerification(userCredential.user); // Send verification email
        // Reload the user to get the updated profile (displayName) and emailVerified status
        await userCredential.user.reload(); 
        // onAuthStateChanged will then pick up the latest user info and save to Firestore
      }
      toast({ 
        title: "Sign-Up Successful!", 
        description: `Welcome, ${name}! A verification email has been sent to ${email}. Please check your inbox.`,
        duration: 10000 // Longer duration for this important message
      });
      router.push('/');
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
       // setLoadingAuth(false) is handled by onAuthStateChanged
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null); // Explicitly set user to null on logout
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

    