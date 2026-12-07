
import express, { Request, Response } from "express";
import PantryItem from "../models/pantryItem";
import Recipe from "../models/recipe-temp";
import GroceryList from "../models/groceryList";
import authMiddleware from "../middleware/authMiddleware";

const router = express.Router();

// GET DASHBOARD STATISTICS
router.get("/", authMiddleware, async (req: Request, res: Response) => {
    try {
        const userId = req.user!.userId;

        const [pantryCount, favoriteMealsCount, groceryLists] =
            await Promise.all([
                PantryItem.countDocuments({ userId }),
                Recipe.countDocuments({ ownerId: userId }),
                GroceryList.find({ userId })
                    .select("items")
                    .lean()
            ]);

        const totalGroceryItems = groceryLists.reduce(
            (total, list) => total + list.items.length,
            0
        );

        const purchasedItems = groceryLists.reduce(
            (total, list) =>
                total + list.items.filter(item => item.isPurchased).length,
            0
        );

        const pendingItems = totalGroceryItems - purchasedItems;

        return res.status(200).json({
            message: "Dashboard statistics retrieved successfully",
            statistics: {
                pantryCount,
                favoriteMealsCount,
                groceryListsCount: groceryLists.length,
                totalGroceryItems,
                purchasedItems,
                pendingItems
            }
        });

    } catch (error) {
        console.error("Dashboard error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

export default router;
