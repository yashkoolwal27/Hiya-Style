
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

export const CategoryProvider = ({ children }: { children: ReactNode }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const seedAndFetchCategories = async () => {
        setLoading(true);
        const categoriesCollectionRef = collection(db, "categories");
        
        // Check if categories collection is empty
        const initialSnapshot = await getDocs(query(categoriesCollectionRef));
        if (initialSnapshot.empty) {
            console.log("No categories found, seeding default categories...");
            const defaultCategories = ["One Piece Dress", "Co-ord Sets", "Hair Accessories", "Ear Rings"];
            const batch = writeBatch(db);
            defaultCategories.forEach(name => {
                const docRef = doc(collection(db, 'categories')); // Firestore will generate an ID
                batch.set(docRef, { name });
            });
            await batch.commit();
            console.log("Default categories seeded.");
        }

        // Now, set up the real-time listener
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
    await addDoc(collection(db, 'categories'), { name });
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
