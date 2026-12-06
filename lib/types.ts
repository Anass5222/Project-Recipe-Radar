export type PantryStatus = "In stock" | "Low stock" | "Out of stock";

export type PantryItem = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  status: PantryStatus;
  location: string;
  expiry?: string;
};

export type Meal = {
  id: string;
  title: string;
  description: string;
  duration: number;
  servings: number;
  category: string;
  image: string;
  ingredients: string[];
  favorite: boolean;
};

export type GroceryItem = {
  id: string;
  name: string;
  aisle: string;
  quantity: string;
  checked: boolean;
};

export type AppNotification = {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  kind: "pantry" | "grocery" | "meal" | "system";
};

export type UserProfile = {
  name: string;
  email: string;
  household: string;
  role: string;
};
