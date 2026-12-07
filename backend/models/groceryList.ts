import mongoose, { Schema } from "mongoose";

const groceryListSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        items: [
            {
                name: {
                    type: String,
                    required: true,
                    trim: true
                },
                quantity: {
                    type: Number,
                    required: true,
                    min: 0
                },
                unit: {
                    type: String,
                    required: true,
                    trim: true
                },
                category: {
                    type: String,
                    required: true,
                    trim: true
                },
                isPurchased: {
                    type: Boolean,
                    default: false
                }
            }
        ],
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

const GroceryList = mongoose.model("GroceryList", groceryListSchema);

export default GroceryList;