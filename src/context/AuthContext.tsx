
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
  const isAdmin = firebaseUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
  try {
    await setDoc(userRef, {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
      photoURL: firebaseUser.photoURL,
      emailVerified: firebaseUser.emailVerified,
      isAdmin: isAdmin, // Save admin status to Firestore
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
    // This function checks for the result of a sign-in redirect.
    // It's useful for catching errors that happen during the redirect flow.
    getRedirectResult(auth)
      .catch((error) => {
        console.error("Firebase Redirect Result Error:", error);
        let userFriendlyMessage = "An unexpected error occurred during sign-in.";
        if (error.code === 'auth/account-exists-with-different-credential') {
          userFriendlyMessage = "An account already exists with this email, but using a different sign-in method (like Email/Password). Please sign in with your original method.";
        } else {
          userFriendlyMessage = error.message || userFriendlyMessage;
        }
        toast({
          title: "Sign-In Failed",
          description: userFriendlyMessage,
          variant: "destructive",
        });
      });
      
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
            // This is a good place to toast a welcome message after a redirect login
            // But we need to avoid toasting on every page load.
            // For now, we'll let the UI change be the indicator of login.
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
  }, [toast]);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      setLoadingAuth(true);
      await signInWithRedirect(auth, provider);
      // The page will now redirect. onAuthStateChanged will handle the user state update upon return.
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      toast({
        title: "Sign-In Error",
        description: error.message || "Could not sign in with Google. Please try again.",
        variant: "destructive",
      });
      setLoadingAuth(false);
    }
  };

  const signInWithFacebook = async () => {
    const provider = new FacebookAuthProvider();
    try {
      setLoadingAuth(true);
      await signInWithRedirect(auth, provider);
      // The page will now redirect. onAuthStateChanged will handle the user state update upon return.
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
      setLoadingAuth(false);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    try {
      setLoadingAuth(true);
      const result = await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged will now trigger the AuthGuard to handle redirection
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
        // onAuthStateChanged will then pick up the latest user info and trigger AuthGuard
      }
      toast({ 
        title: "Sign-Up Successful!", 
        description: `Welcome, ${name}! A verification email has been sent to ${email}. Please check your inbox.`,
        duration: 10000 // Longer duration for this important message
      });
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
      // The AuthGuard will handle redirecting to the account page.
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
