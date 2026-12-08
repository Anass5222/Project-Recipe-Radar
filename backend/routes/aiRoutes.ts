import express, { Request, Response } from "express";
import Anthropic from "@anthropic-ai/sdk";
import authMiddleware from "../middleware/authMiddleware";
import PantryItem from "../models/pantryItem";

const router = express.Router();

router.post(
    "/suggestions",
    authMiddleware,
    async (req: Request, res: Response) => {
        try {
            const userId = req.user!.userId;

            const apiKey = process.env.ANTHROPIC_API_KEY;

            if (!apiKey) {
                return res.status(500).json({
                    message: "AI API key is not configured."
                });
            }

            const anthropic = new Anthropic({
                apiKey
            });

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
                category: item.category,
                expiryDate: item.expiryDate
            }));

            const prompt = `
            Based on these available pantry ingredients:
            ${JSON.stringify(ingredients, null, 2)}

            Suggest 3 meals that can be prepared using these ingredients.

            For each meal include:
            1. Meal name
            2. Description
            3. Ingredients needed
            4. Preparation steps
            5. Preparation time

            Prioritize ingredients that expire soon.
            Do not assume ingredients are available if they are
            not listed in the pantry.

            Return clear and well-organized suggestions.
            `;

            const response = await anthropic.messages.create({
                model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6",
                max_tokens: 1500,
                messages: [
                    {
                        role: "user",
                        content: prompt
                    }
                ]
            });

            const suggestions = response.content
                .filter(block => block.type === "text")
                .map(block => block.text)
                .join("\n");

            return res.status(200).json({
                message: "AI meal suggestions generated successfully.",
                ingredients,
                suggestions
            });

        } catch (error) {
            console.error("AI meal suggestions error:", error);

            return res.status(500).json({
                message: "Failed to generate meal suggestions."
            });
        }
    }
);

export default router;
