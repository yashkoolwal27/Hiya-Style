'use client';

import type { Category } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, onSnapshot, query, orderBy, getDocs, writeBatch, doc } from 'firebase/firestore';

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

  useEffect(() => {
    const seedAndFetchCategories = async () => {
        setLoading(true);
        const categoriesCollectionRef = collection(db, "categories");
        
        // --- Improved Seeding Logic ---
        const existingCategoriesSnapshot = await getDocs(query(categoriesCollectionRef));
        const existingCategoryNames = new Set(existingCategoriesSnapshot.docs.map(doc => doc.data().name));
        
        const missingCategories = DEFAULT_CATEGORIES.filter(name => !existingCategoryNames.has(name));

        if (missingCategories.length > 0) {
            console.log("Found missing default categories, seeding:", missingCategories.join(", "));
            const batch = writeBatch(db);
            missingCategories.forEach(name => {
                const docRef = doc(collection(db, 'categories')); // Firestore generates ID
                batch.set(docRef, { name });
            });
            await batch.commit();
            console.log("Missing default categories have been seeded.");
        }
        // --- End of Improved Seeding Logic ---

        // Now, set up the real-time listener which will fetch all categories including newly seeded ones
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

        return unsubscribe;
    }

    const unsubPromise = seedAndFetchCategories();

    return () => {
        unsubPromise.then(unsub => unsub && unsub());
    };
  }, []);

  const addCategory = async (name: string) => {
    // To prevent duplicates from the admin UI
    const normalizedName = name.trim();
    if (!normalizedName) return;

    const isDuplicate = categories.some(cat => cat.name.toLowerCase() === normalizedName.toLowerCase());
    if (isDuplicate) {
        console.warn(`Category "${normalizedName}" already exists.`);
        return; // Or throw an error to show in toast
    }
    await addDoc(collection(db, 'categories'), { name: normalizedName });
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
