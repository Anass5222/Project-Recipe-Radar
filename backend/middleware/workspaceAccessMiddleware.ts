import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import Workspace from "../models/workspace";
import Membership from "../models/membership";

const workspaceAccessMiddleware = (
    ...allowedRoles: ("manager" | "member")[]
) => {
    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const workspaceId = req.params.workspaceId as string;

            if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
                return res.status(400).json({
                    message: "Invalid workspace ID"
                });
            }

            const workspace = await Workspace.findOne({
                _id: workspaceId,
                isActive: true
            });

            if (!workspace) {
                return res.status(404).json({
                    message: "Workspace not found or inactive"
                });
            }

            const membership = await Membership.findOne({
                userId: req.user!.userId,
                workspaceId,
                isActive: true
            });

            if (!membership) {
                return res.status(403).json({
                    message: "You are not a member of this workspace"
                });
            }

            if (
                allowedRoles.length > 0 &&
                !allowedRoles.includes(membership.role)
            ) {
                return res.status(403).json({
                    message: "You do not have permission to perform this action"
                });
            }

            next();

        } catch (error) {
            console.error("Workspace access error:", error);

            return res.status(500).json({
                message: "Workspace access verification failed"
            });
        }
    };
};

export default workspaceAccessMiddleware;
