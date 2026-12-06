import type { AppNotification, GroceryItem, Meal, PantryItem, UserProfile } from "./types";

export const initialPantry: PantryItem[] = [
  { id: "p1", name: "Cherry tomatoes", category: "Vegetables", quantity: 450, unit: "g", status: "In stock", location: "Fridge", expiry: "2026-12-10" },
  { id: "p2", name: "Basmati rice", category: "Grains", quantity: 1.2, unit: "kg", status: "In stock", location: "Pantry" },
  { id: "p3", name: "Free-range eggs", category: "Dairy & Eggs", quantity: 4, unit: "pcs", status: "Low stock", location: "Fridge", expiry: "2026-12-12" },
  { id: "p4", name: "Baby spinach", category: "Vegetables", quantity: 80, unit: "g", status: "Low stock", location: "Fridge", expiry: "2026-12-07" },
  { id: "p5", name: "Chickpeas", category: "Canned goods", quantity: 2, unit: "cans", status: "In stock", location: "Pantry" },
  { id: "p6", name: "Olive oil", category: "Condiments", quantity: 500, unit: "ml", status: "In stock", location: "Pantry" },
  { id: "p7", name: "Greek yogurt", category: "Dairy & Eggs", quantity: 0, unit: "g", status: "Out of stock", location: "Fridge" },
  { id: "p8", name: "Red onion", category: "Vegetables", quantity: 3, unit: "pcs", status: "In stock", location: "Pantry" },
];

export const initialMeals: Meal[] = [
  { id: "m1", title: "Golden chickpea bowl", description: "A bright, filling bowl with tomatoes, herbs and a lemony yogurt drizzle.", duration: 25, servings: 2, category: "Lunch", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=85", ingredients: ["Chickpeas", "Cherry tomatoes", "Baby spinach", "Greek yogurt", "Lemon"], favorite: true },
  { id: "m2", title: "Garden tomato shakshuka", description: "Soft eggs simmered in a rich tomato and pepper sauce.", duration: 30, servings: 2, category: "Dinner", image: "https://images.unsplash.com/photo-1590412200988-a436970781fa?auto=format&fit=crop&w=1000&q=85", ingredients: ["Eggs", "Cherry tomatoes", "Red onion", "Olive oil", "Paprika"], favorite: true },
  { id: "m3", title: "Creamy spinach rice", description: "Comforting rice with wilted greens and a little garlic.", duration: 20, servings: 3, category: "Quick meal", image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1000&q=85", ingredients: ["Basmati rice", "Baby spinach", "Garlic", "Vegetable stock"], favorite: false },
  { id: "m4", title: "Mediterranean tomato toast", description: "Crunchy sourdough topped with juicy tomatoes and olive oil.", duration: 10, servings: 1, category: "Breakfast", image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=1000&q=85", ingredients: ["Cherry tomatoes", "Sourdough bread", "Olive oil", "Basil"], favorite: false },
];

export const initialGrocery: GroceryItem[] = [
  { id: "g1", name: "Greek yogurt", aisle: "Dairy & chilled", quantity: "1 tub", checked: false },
  { id: "g2", name: "Fresh lemons", aisle: "Fruit & vegetables", quantity: "3 pcs", checked: false },
  { id: "g3", name: "Sourdough bread", aisle: "Bakery", quantity: "1 loaf", checked: true },
  { id: "g4", name: "Garlic", aisle: "Fruit & vegetables", quantity: "1 bulb", checked: false },
  { id: "g5", name: "Vegetable stock", aisle: "Pantry & canned", quantity: "1 carton", checked: false },
  { id: "g6", name: "Fresh basil", aisle: "Fruit & vegetables", quantity: "1 bunch", checked: true },
];

export const initialNotifications: AppNotification[] = [
  { id: "n1", title: "Spinach is running low", description: "You have about 80 g left in your fridge.", time: "12 min ago", read: false, kind: "pantry" },
  { id: "n2", title: "Shopping list is ready", description: "Your weekly list has 6 items grouped by aisle.", time: "Yesterday", read: false, kind: "grocery" },
  { id: "n3", title: "A new meal idea is waiting", description: "Try a golden chickpea bowl with your pantry items.", time: "Yesterday", read: true, kind: "meal" },
  { id: "n4", title: "Pantry updated", description: "Your household manager updated the pantry stock.", time: "2 days ago", read: true, kind: "system" },
];

export const initialProfile: UserProfile = {
  name: "Yasmine El Amrani",
  email: "yasmine@example.com",
  household: "The Green Kitchen",
  role: "Household Manager",
};
