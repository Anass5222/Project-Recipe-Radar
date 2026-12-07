import mongoose, { Schema } from "mongoose";

const pantryItemSchema = new Schema(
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
        expiryDate: {
            type: Date
        },
        expiryNotificationSentFor: {
        type: Date,
        default: null
        },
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

const PantryItem = mongoose.model("PantryItem", pantryItemSchema);

export default PantryItem;
