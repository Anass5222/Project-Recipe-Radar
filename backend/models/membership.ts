import mongoose, { Schema, Document } from "mongoose";

export interface IMembership extends Document {
    userId: mongoose.Types.ObjectId;
    workspaceId: mongoose.Types.ObjectId;
    role: "manager" | "member";
    isActive: boolean;
}

const membershipSchema = new Schema<IMembership>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        workspaceId: {
            type: Schema.Types.ObjectId,
            ref: "Workspace",
            required: true
        },
        role: {
            type: String,
            enum: ["manager", "member"],
            default: "member"
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

membershipSchema.index(
    { userId: 1, workspaceId: 1 },
    { unique: true }
);

const Membership = mongoose.model<IMembership>(
    "Membership",
    membershipSchema
);

export default Membership;
