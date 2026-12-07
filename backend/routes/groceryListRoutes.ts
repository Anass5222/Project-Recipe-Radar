import express, { Request, Response } from "express";
import mongoose from "mongoose";
import GroceryList from "../models/groceryList";
import authMiddleware from "../middleware/authMiddleware";

const router = express.Router();

// VALIDATE GROCERY ITEMS
const validateItems = (items: any): boolean => {
    if (!Array.isArray(items)) return false;

    return items.every((item: any) =>
        item &&
        typeof item.name === "string" &&
        item.name.trim() !== "" &&
        typeof item.quantity === "number" &&
        Number.isFinite(item.quantity) &&
        item.quantity >= 0 &&
        typeof item.unit === "string" &&
        item.unit.trim() !== "" &&
        typeof item.category === "string" &&
        item.category.trim() !== "" &&
        (
            item.isPurchased === undefined ||
            typeof item.isPurchased === "boolean"
        )
    );
};

// CREATE GROCERY LIST
router.post("/", authMiddleware, async (req: Request, res: Response) => {
    try {
        const { name, items } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "A valid grocery list name is required"
            });
        }

        if (!validateItems(items)) {
            return res.status(400).json({
                message: "Invalid grocery items. Each item requires name, quantity, unit and category"
            });
        }

        const newList = new GroceryList({
            name: name.trim(),
            items,
            userId: req.user!.userId
        });

        await newList.save();

        return res.status(201).json({
            message: "Grocery list created successfully",
            groceryList: newList
        });

    } catch (error) {
        console.error("Create grocery list error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

// GET ALL GROCERY LISTS
router.get("/", authMiddleware, async (req: Request, res: Response) => {
    try {
        const groceryLists = await GroceryList.find({
            userId: req.user!.userId
        });

        return res.status(200).json({
            message: "Grocery lists retrieved successfully",
            groceryLists
        });

    } catch (error) {
        console.error("Get grocery lists error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

// UPDATE GROCERY LIST
router.put("/:id", authMiddleware, async (req: Request, res: Response) => {
    try {
        const listId = String(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(listId)) {
            return res.status(400).json({
                message: "Invalid grocery list ID"
            });
        }

        const { name, items } = req.body;

        const updateData: Record<string, unknown> = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    message: "Name must be a non-empty string"
                });
            }

            updateData.name = name.trim();
        }

        if (items !== undefined) {
            if (!validateItems(items)) {
                return res.status(400).json({
                    message: "Invalid grocery items"
                });
            }

            updateData.items = items;
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "At least one field is required for update"
            });
        }

        const updatedList = await GroceryList.findOneAndUpdate(
            {
                _id: listId,
                userId: req.user!.userId
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedList) {
            return res.status(404).json({
                message: "Grocery list not found"
            });
        }

        return res.status(200).json({
            message: "Grocery list updated successfully",
            groceryList: updatedList
        });

    } catch (error) {
        console.error("Update grocery list error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

// UPDATE GROCERY ITEM STATUS
router.patch(
    "/:id/items/:itemId",
    authMiddleware,
    async (req: Request, res: Response) => {
        try {
            const listId = String(req.params.id);
            const itemId = String(req.params.itemId);
            const { isPurchased } = req.body;

            if (
                !mongoose.Types.ObjectId.isValid(listId) ||
                !mongoose.Types.ObjectId.isValid(itemId)
            ) {
                return res.status(400).json({
                    message: "Invalid grocery list or item ID"
                });
            }

            if (typeof isPurchased !== "boolean") {
                return res.status(400).json({
                    message: "isPurchased must be true or false"
                });
            }

            const updatedList = await GroceryList.findOneAndUpdate(
                {
                    _id: listId,
                    userId: req.user!.userId,
                    "items._id": itemId
                },
                {
                    $set: {
                        "items.$.isPurchased": isPurchased
                    }
                },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!updatedList) {
                return res.status(404).json({
                    message: "Grocery list or item not found"
                });
            }

            return res.status(200).json({
                message: "Grocery item status updated successfully",
                groceryList: updatedList
            });

        } catch (error) {
            console.error("Update grocery item status error:", error);

            return res.status(500).json({
                message: "Server error"
            });
        }
    }
);

// DELETE GROCERY LIST
router.delete("/:id", authMiddleware, async (req: Request, res: Response) => {
    try {
        const listId = String(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(listId)) {
            return res.status(400).json({
                message: "Invalid grocery list ID"
            });
        }

        const deletedList = await GroceryList.findOneAndDelete({
            _id: listId,
            userId: req.user!.userId
        });

        if (!deletedList) {
            return res.status(404).json({
                message: "Grocery list not found"
            });
        }

        return res.status(200).json({
            message: "Grocery list deleted successfully"
        });

    } catch (error) {
        console.error("Delete grocery list error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

export default router;
