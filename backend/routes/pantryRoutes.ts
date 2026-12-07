import express, { Request, Response } from "express";
import mongoose from "mongoose";
import PantryItem from "../models/pantryItem";
import authMiddleware from "../middleware/authMiddleware";

const router = express.Router();

// ADD PANTRY ITEM
router.post("/", authMiddleware, async (req: Request, res: Response) => {
    try {
        const { name, quantity, unit, category, expiryDate } = req.body;

        if (
            typeof name !== "string" || !name.trim() ||
            quantity === undefined ||
            typeof unit !== "string" || !unit.trim() ||
            typeof category !== "string" || !category.trim()
        ) {
            return res.status(400).json({
                message: "Name, quantity, unit and category are required"
            });
        }

        if (
            typeof quantity !== "number" ||
            !Number.isFinite(quantity) ||
            quantity < 0
        ) {
            return res.status(400).json({
                message: "Quantity must be a valid non-negative number"
            });
        }

        if (
            expiryDate !== undefined &&
            expiryDate !== null &&
            !Number.isFinite(Date.parse(expiryDate))
        ) {
            return res.status(400).json({
                message: "Invalid expiry date"
            });
        }

        const newItem = new PantryItem({
            name: name.trim(),
            quantity,
            unit: unit.trim(),
            category: category.trim(),
            expiryDate,
            userId: req.user!.userId
        });

        await newItem.save();

        return res.status(201).json({
            message: "Pantry item added successfully",
            item: newItem
        });

    } catch (error) {
        console.error("Add pantry item error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

// GET ALL PANTRY ITEMS
router.get("/", authMiddleware, async (req: Request, res: Response) => {
    try {
        const items = await PantryItem.find({
            userId: req.user!.userId
        });

        return res.status(200).json({
            message: "Pantry items retrieved successfully",
            items
        });

    } catch (error) {
        console.error("Get pantry items error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

// UPDATE PANTRY ITEM
router.put("/:id", authMiddleware, async (req: Request, res: Response) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(String(req.params.id))) {
            return res.status(400).json({
                message: "Invalid pantry item ID"
            });
        }

        const { name, quantity, unit, category, expiryDate } = req.body;

        if (
            name !== undefined &&
            (typeof name !== "string" || !name.trim())
        ) {
            return res.status(400).json({
                message: "Name must be a non-empty string"
            });
        }

        if (
            quantity !== undefined &&
            (
                typeof quantity !== "number" ||
                !Number.isFinite(quantity) ||
                quantity < 0
            )
        ) {
            return res.status(400).json({
                message: "Quantity must be a valid non-negative number"
            });
        }

        if (
            unit !== undefined &&
            (typeof unit !== "string" || !unit.trim())
        ) {
            return res.status(400).json({
                message: "Unit must be a non-empty string"
            });
        }

        if (
            category !== undefined &&
            (typeof category !== "string" || !category.trim())
        ) {
            return res.status(400).json({
                message: "Category must be a non-empty string"
            });
        }

        if (
            expiryDate !== undefined &&
            expiryDate !== null &&
            !Number.isFinite(Date.parse(expiryDate))
        ) {
            return res.status(400).json({
                message: "Invalid expiry date"
            });
        }

        const updateData: Record<string, unknown> = {};

        if (name !== undefined) updateData.name = name.trim();
        if (quantity !== undefined) updateData.quantity = quantity;
        if (unit !== undefined) updateData.unit = unit.trim();
        if (category !== undefined) updateData.category = category.trim();
        if (expiryDate !== undefined) updateData.expiryDate = expiryDate;

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "At least one field is required for update"
            });
        }

        const updatedItem = await PantryItem.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user!.userId
            },
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedItem) {
            return res.status(404).json({
                message: "Pantry item not found"
            });
        }

        return res.status(200).json({
            message: "Pantry item updated successfully",
            item: updatedItem
        });

    } catch (error) {
        console.error("Update pantry item error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

// DELETE PANTRY ITEM
router.delete("/:id", authMiddleware, async (req: Request, res: Response) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(String((req.params.id)))) {
            return res.status(400).json({
                message: "Invalid pantry item ID"
            });
        }

        const deletedItem = await PantryItem.findOneAndDelete({
            _id: req.params.id,
            userId: req.user!.userId
        });

        if (!deletedItem) {
            return res.status(404).json({
                message: "Pantry item not found"
            });
        }

        return res.status(200).json({
            message: "Pantry item deleted successfully"
        });

    } catch (error) {
        console.error("Delete pantry item error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

export default router;
