
'use client';

import type { Category } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, onSnapshot, query, orderBy, getDocs, writeBatch, doc } from 'firebase/firestore';
import { useAuth } from './AuthContext';

interface CategoryContextType {
  categories: Category[];
  addCategory: (name: string) => Promise<void>;
  loading: boolean;
}

const CategoryContext = createContext<CategoryContextType | undefined>(undefined);

const DEFAULT_CATEGORIES = [
    "Tops", "Bottoms", "Dresses", "Outerwear", "Shoes", 
    "One Piece Dress", "Co-ord Sets", "Hair Accessories", "Ear Rings"
];

export const CategoryProvider = ({ children }: { children: ReactNode }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, loadingAuth } = useAuth(); // Get user and auth loading state

  useEffect(() => {
    // This listener fetches categories for all users.
    const categoriesCollectionRef = collection(db, "categories");
    const q = query(categoriesCollectionRef, orderBy("name"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const categoriesData = snapshot.docs.map(doc => ({
            id: doc.id,
            name: doc.data().name
        })) as Category[];
        setCategories(categoriesData);
        setLoading(false);
    }, (error) => {
        console.error("Error fetching categories:", error);
        setLoading(false);
    });

    // This function seeds missing categories, but only runs if an admin is logged in.
    const seedInitialCategories = async () => {
        // Wait for auth to be resolved and check if user is an admin.
        if (!loadingAuth && user?.isAdmin) {
            const existingCategoriesSnapshot = await getDocs(query(categoriesCollectionRef));
            const existingCategoryNames = new Set(existingCategoriesSnapshot.docs.map(doc => doc.data().name));
            
            const missingCategories = DEFAULT_CATEGORIES.filter(name => !existingCategoryNames.has(name));

            if (missingCategories.length > 0) {
                console.log("Admin detected. Seeding missing default categories:", missingCategories.join(", "));
                const batch = writeBatch(db);
                missingCategories.forEach(name => {
                    const docRef = doc(collection(db, 'categories')); // Firestore generates ID
                    batch.set(docRef, { name });
                });
                try {
                    await batch.commit();
                    console.log("Missing default categories have been seeded.");
                } catch (e) {
                    console.error("Error seeding categories:", e); // Log potential permission error
                }
            }
        }
    };
    
    seedInitialCategories();

    // Cleanup the listener on unmount
    return () => {
        unsubscribe();
    };
  }, [user, loadingAuth]); // Rerun this effect when the user's auth state changes

  const addCategory = async (name: string) => {
    const trimmedCategoryName = name.trim();
    if (!trimmedCategoryName) return;

    const isDuplicate = categories.some(cat => cat.name.toLowerCase() === trimmedCategoryName.toLowerCase());
    if (isDuplicate) {
        console.warn(`Category "${trimmedCategoryName}" already exists.`);
        return;
    }
    await addDoc(collection(db, 'categories'), { name: trimmedCategoryName });
  };

  return (
    <CategoryContext.Provider value={{ categories, addCategory, loading }}>
      {children}
    </CategoryContext.Provider>
  );
};

export const useCategories = () => {
  const context = useContext(CategoryContext);
  if (context === undefined) {
    throw new Error('useCategories must be used within a CategoryProvider');
  }
  return context;
};
