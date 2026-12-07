import express, { Request, Response } from "express";
import authMiddleware from "../middleware/authMiddleware";
import PantryItem from "../models/pantryItem";

const router = express.Router();

// Generate meal suggestions using the user's pantry
router.post("/suggestions", authMiddleware, async (req: Request, res: Response) => {
    try {
        const userId = req.user!.userId;

        const pantryItems = await PantryItem.find({ userId })
            .select("name quantity unit category expiryDate")
            .lean();

        if (pantryItems.length === 0) {
            return res.status(400).json({
                message: "Your pantry is empty. Add ingredients first."
            });
        }

        const ingredients = pantryItems.map(item => ({
            name: item.name,
            quantity: item.quantity,
            unit: item.unit,
            category: item.category
        }));

        return res.status(200).json({
            message: "Pantry ingredients retrieved for AI meal suggestions.",
            ingredients,
            aiIntegration: "Pending"
        });

    } catch (error) {
        console.error("AI meal suggestions error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

export default router;
