
'use client';

import type { Category } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, onSnapshot, query, orderBy, writeBatch, doc } from 'firebase/firestore';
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
  const { user } = useAuth();

  useEffect(() => {
    const categoriesCollectionRef = collection(db, "categories");
    const q = query(categoriesCollectionRef, orderBy("name"));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
        const categoriesData = snapshot.docs.map(doc => ({
            id: doc.id,
            name: doc.data().name
        })) as Category[];
        
        setCategories(categoriesData);

        // Seeding logic: if the database is empty and an admin is logged in, seed the default categories.
        if (snapshot.empty && user?.isAdmin) {
            console.log("Admin detected and no categories found. Seeding default categories...");
            setLoading(true); // Keep loading until seeding is done
            const batch = writeBatch(db);
            DEFAULT_CATEGORIES.forEach(name => {
                const docRef = doc(collection(db, 'categories')); // Firestore generates ID
                batch.set(docRef, { name });
            });
            try {
                await batch.commit();
                console.log("Default categories have been seeded.");
                // The onSnapshot listener will automatically be called again with the new data,
                // which will then set loading to false.
            } catch (e) {
                console.error("Error seeding categories:", e);
                setLoading(false); // Stop loading on error
            }
        } else {
            setLoading(false);
        }
    }, (error) => {
        console.error("Error fetching categories:", error);
        setLoading(false);
    });

    // Cleanup the listener on unmount
    return () => unsubscribe();
  }, [user]); // Re-run when user auth state changes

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
