"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { initialGrocery, initialMeals, initialNotifications, initialPantry, initialProfile } from "@/lib/demo-data";
import type { AppNotification, GroceryItem, Meal, PantryItem, UserProfile } from "@/lib/types";
import { useAuth } from "@/components/AuthContext";

type DemoContextValue = {
  pantry: PantryItem[];
  meals: Meal[];
  grocery: GroceryItem[];
  notifications: AppNotification[];
  profile: UserProfile;
  addPantry: (item: Omit<PantryItem, "id">) => void;
  updatePantry: (item: PantryItem) => void;
  deletePantry: (id: string) => void;
  toggleFavorite: (id: string) => void;
  addGrocery: (item: Omit<GroceryItem, "id" | "checked">) => void;
  toggleGrocery: (id: string) => void;
  updateProfile: (profile: UserProfile) => void;
  markNotificationsRead: () => void;
  addNotification: (item: Omit<AppNotification, "id" | "read" | "time">) => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);
const STORAGE_KEY = "reciperadar-demo-v2";

export function DemoProvider({ children }: { children: ReactNode }) {
  const [pantry, setPantry] = useState(initialPantry);
  const [meals, setMeals] = useState(initialMeals);
  const [grocery, setGrocery] = useState(initialGrocery);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [profile, setProfile] = useState(initialProfile);
  const { user, loading: authLoading } = useAuth();
  const storageKey = `${STORAGE_KEY}:${user?.id ?? "guest"}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    setLoadedKey(null);
    setPantry(initialPantry);
    setMeals(initialMeals);
    setGrocery(initialGrocery);
    setNotifications(initialNotifications);
    setProfile(initialProfile);
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data.pantry)) setPantry(data.pantry);
        if (Array.isArray(data.meals)) setMeals(data.meals);
        if (Array.isArray(data.grocery)) setGrocery(data.grocery);
        if (Array.isArray(data.notifications)) setNotifications(data.notifications);
        if (data.profile && typeof data.profile === "object") setProfile(data.profile);
      }
    } catch (error) {
      console.warn("RecipeRadar local data could not be restored.", error);
    } finally {
      setLoadedKey(storageKey);
    }
  }, [authLoading, storageKey]);

  useEffect(() => {
    if (authLoading || loadedKey !== storageKey) return;
    localStorage.setItem(storageKey, JSON.stringify({ pantry, meals, grocery, notifications, profile }));
  }, [pantry, meals, grocery, notifications, profile, authLoading, loadedKey, storageKey]);

  const value = useMemo<DemoContextValue>(() => ({
    pantry,
    meals,
    grocery,
    notifications,
    profile,
    addPantry: (item) => setPantry((current) => [{ ...item, id: crypto.randomUUID() }, ...current]),
    updatePantry: (item) => setPantry((current) => current.map((entry) => entry.id === item.id ? item : entry)),
    deletePantry: (id) => setPantry((current) => current.filter((item) => item.id !== id)),
    toggleFavorite: (id) => setMeals((current) => current.map((meal) => meal.id === id ? { ...meal, favorite: !meal.favorite } : meal)),
    addGrocery: (item) => setGrocery((current) => [...current, { ...item, id: crypto.randomUUID(), checked: false }]),
    toggleGrocery: (id) => setGrocery((current) => current.map((item) => item.id === id ? { ...item, checked: !item.checked } : item)),
    updateProfile: setProfile,
    markNotificationsRead: () => setNotifications((current) => current.map((item) => ({ ...item, read: true }))),
    addNotification: (item) => setNotifications((current) => [{ ...item, id: crypto.randomUUID(), read: false, time: "Just now" }, ...current]),
  }), [pantry, meals, grocery, notifications, profile]);

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemoStore() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemoStore must be used inside DemoProvider");
  return context;
}
