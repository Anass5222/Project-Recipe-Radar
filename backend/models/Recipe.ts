import mongoose, { Schema } from "mongoose";

const recipeSchema = new Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            trim: true
        },

        ingredients: [
            {
                name: {
                    type: String,
                    required: true
                },
                quantity: {
                    type: Number,
                    min: 0
                },
                unit: {
                    type: String
                }
            }
        ],

        preparationSteps: {
            type: [String],
            required: true
        },

        notes: {
            type: String
        },

        ownerId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

const Recipe = mongoose.model("Recipe", recipeSchema);

export default Recipe;