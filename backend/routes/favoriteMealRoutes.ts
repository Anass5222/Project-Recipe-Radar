import express, { Request, Response } from "express";
import mongoose from "mongoose";
import Recipe from "../models/recipe-temp";
import authMiddleware from "../middleware/authMiddleware";

const router = express.Router();

// CREATE FAVORITE MEAL
router.post("/", authMiddleware, async (req: Request, res: Response) => {
    try {
        const {
            title,
            description,
            ingredients,
            preparationSteps,
            notes
        } = req.body;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Title is required"
            });
        }

        if (!Array.isArray(ingredients) || ingredients.length === 0) {
            return res.status(400).json({
                message: "At least one ingredient is required"
            });
        }

        if (
            ingredients.some((ingredient: any) =>
                !ingredient.name ||
                typeof ingredient.name !== "string" ||
                !ingredient.name.trim() ||
                (
                    ingredient.quantity !== undefined &&
                    (
                        typeof ingredient.quantity !== "number" ||
                        !Number.isFinite(ingredient.quantity) ||
                        ingredient.quantity < 0
                    )
                )
            )
        ) {
            return res.status(400).json({
                message: "Invalid ingredient data"
            });
        }

        if (
            !Array.isArray(preparationSteps) ||
            preparationSteps.length === 0 ||
            preparationSteps.some(
                (step: any) => typeof step !== "string" || !step.trim()
            )
        ) {
            return res.status(400).json({
                message: "Valid preparation steps are required"
            });
        }

        const newRecipe = new Recipe({
            title: title.trim(),
            description,
            ingredients,
            preparationSteps,
            notes,
            ownerId: req.user!.userId
        });

        await newRecipe.save();

        return res.status(201).json({
            message: "Favorite meal created successfully",
            recipe: newRecipe
        });

    } catch (error) {
        console.error("Create favorite meal error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

// GET ALL FAVORITE MEALS
router.get("/", authMiddleware, async (req: Request, res: Response) => {
    try {
        const recipes = await Recipe.find({
            ownerId: req.user!.userId
        });

        return res.status(200).json({
            message: "Favorite meals retrieved successfully",
            recipes
        });

    } catch (error) {
        console.error("Get favorite meals error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

// UPDATE FAVORITE MEAL
router.put("/:id", authMiddleware, async (req: Request, res: Response) => {
    try {
        const recipeId = String(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(recipeId)) {
            return res.status(400).json({
                message: "Invalid favorite meal ID"
            });
        }

        const {
            title,
            description,
            ingredients,
            preparationSteps,
            notes
        } = req.body;

        const updateData: Record<string, unknown> = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    message: "Title must be a non-empty string"
                });
            }
            updateData.title = title.trim();
        }

        if (description !== undefined) {
            updateData.description = description;
        }

        if (ingredients !== undefined) {
            if (
                !Array.isArray(ingredients) ||
                ingredients.length === 0 ||
                ingredients.some((ingredient: any) =>
                    !ingredient.name ||
                    typeof ingredient.name !== "string" ||
                    !ingredient.name.trim() ||
                    (
                        ingredient.quantity !== undefined &&
                        (
                            typeof ingredient.quantity !== "number" ||
                            !Number.isFinite(ingredient.quantity) ||
                            ingredient.quantity < 0
                        )
                    )
                )
            ) {
                return res.status(400).json({
                    message: "Invalid ingredients"
                });
            }
            updateData.ingredients = ingredients;
        }

        if (preparationSteps !== undefined) {
            if (
                !Array.isArray(preparationSteps) ||
                preparationSteps.length === 0 ||
                preparationSteps.some(
                    (step: any) => typeof step !== "string" || !step.trim()
                )
            ) {
                return res.status(400).json({
                    message: "Invalid preparation steps"
                });
            }
            updateData.preparationSteps = preparationSteps;
        }

        if (notes !== undefined) {
            updateData.notes = notes;
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "At least one field is required for update"
            });
        }

        const updatedRecipe = await Recipe.findOneAndUpdate(
            {
                _id: recipeId,
                ownerId: req.user!.userId
            },
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedRecipe) {
            return res.status(404).json({
                message: "Favorite meal not found"
            });
        }

        return res.status(200).json({
            message: "Favorite meal updated successfully",
            recipe: updatedRecipe
        });

    } catch (error) {
        console.error("Update favorite meal error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

// DELETE FAVORITE MEAL
router.delete("/:id", authMiddleware, async (req: Request, res: Response) => {
    try {
        const recipeId = String(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(recipeId)) {
            return res.status(400).json({
                message: "Invalid favorite meal ID"
            });
        }

        const deletedRecipe = await Recipe.findOneAndDelete({
            _id: recipeId,
            ownerId: req.user!.userId
        });

        if (!deletedRecipe) {
            return res.status(404).json({
                message: "Favorite meal not found"
            });
        }

        return res.status(200).json({
            message: "Favorite meal deleted successfully"
        });

    } catch (error) {
        console.error("Delete favorite meal error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

export default router;
