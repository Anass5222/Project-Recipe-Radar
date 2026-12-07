import express, { Request, Response } from "express";
import Workspace from "../models/workspace";
import Membership from "../models/membership";
import authMiddleware from "../middleware/authMiddleware";
import workspaceAccessMiddleware from "../middleware/workspaceAccessMiddleware";
import User from "../models/user";
import mongoose from "mongoose";

const router = express.Router();

// CREATE WORKSPACE
router.post("/", authMiddleware, async (req: Request, res: Response) => {
    try {
        const { name, description } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Workspace name is required"
            });
        }

        if (
            description !== undefined &&
            typeof description !== "string"
        ) {
            return res.status(400).json({
                message: "Description must be a string"
            });
        }

        const workspace = await Workspace.create({
            name: name.trim(),
            description: description?.trim() || "",
            createdBy: req.user!.userId
        });

        await Membership.create({
            userId: req.user!.userId,
            workspaceId: workspace._id,
            role: "manager"
        });

        return res.status(201).json({
            message: "Workspace created successfully",
            workspace
        });

    } catch (error) {
        console.error("Create workspace error:", error);

        return res.status(500).json({
            message: "Failed to create workspace"
        });
    }
});

// GET USER WORKSPACES
router.get("/", authMiddleware, async (req: Request, res: Response) => {
    try {
        const memberships = await Membership.find({
            userId: req.user!.userId,
            isActive: true
        }).populate("workspaceId");

        return res.status(200).json({
            message: "Workspaces fetched successfully",
            workspaces: memberships
        });

    } catch (error) {
        console.error("Fetch workspaces error:", error);

        return res.status(500).json({
            message: "Failed to fetch workspaces"
        });
    }
});
// GET WORKSPACE DETAILS
router.get(
    "/:workspaceId",
    authMiddleware,
    workspaceAccessMiddleware("manager", "member"),
    async (req: Request, res: Response) => {
        try {
            const workspace = await Workspace.findById(
                req.params.workspaceId
            );

            if (!workspace || !workspace.isActive) {
                return res.status(404).json({
                    message: "Workspace not found"
                });
            }

            return res.status(200).json({
                message: "Workspace fetched successfully",
                workspace
            });

        } catch (error) {
            console.error("Get workspace error:", error);

            return res.status(500).json({
                message: "Failed to fetch workspace"
            });
        }
    }
);

// UPDATE WORKSPACE
router.put(
    "/:workspaceId",
    authMiddleware,
    workspaceAccessMiddleware("manager"),
    async (req: Request, res: Response) => {
        try {
            const { name, description } = req.body;

            if (
                name !== undefined &&
                (typeof name !== "string" || !name.trim())
            ) {
                return res.status(400).json({
                    message: "Workspace name cannot be empty"
                });
            }

            if (
                description !== undefined &&
                typeof description !== "string"
            ) {
                return res.status(400).json({
                    message: "Description must be a string"
                });
            }

            const workspace = await Workspace.findByIdAndUpdate(
                req.params.workspaceId,
                {
                    ...(name !== undefined && { name: name.trim() }),
                    ...(description !== undefined && {
                        description: description.trim()
                    })
                },
                { new: true, runValidators: true }
            );

            return res.status(200).json({
                message: "Workspace updated successfully",
                workspace
            });

        } catch (error) {
            console.error("Update workspace error:", error);

            return res.status(500).json({
                message: "Failed to update workspace"
            });
        }
    }
);

// DELETE WORKSPACE (SOFT DELETE)
router.delete(
    "/:workspaceId",
    authMiddleware,
    workspaceAccessMiddleware("manager"),
    async (req: Request, res: Response) => {
        try {
            const workspace = await Workspace.findByIdAndUpdate(
                req.params.workspaceId,
                { isActive: false },
                { new: true }
            );

            if (!workspace) {
                return res.status(404).json({
                    message: "Workspace not found"
                });
            }

            await Membership.updateMany(
                { workspaceId: workspace._id },
                { isActive: false }
            );

            return res.status(200).json({
                message: "Workspace deleted successfully"
            });

        } catch (error) {
            console.error("Delete workspace error:", error);

            return res.status(500).json({
                message: "Failed to delete workspace"
            });
        }
    }
);


router.post(
    "/:workspaceId/members",
    authMiddleware,
    workspaceAccessMiddleware("manager"),
    async (req: Request, res: Response) => {
        try {
            const { userId } = req.body;

            // GET WORKSPACE ID
            const workspaceId = String(req.params.workspaceId);

            if (!userId) {
                return res.status(400).json({
                    message: "User ID is required"
                });
            }

            if (!mongoose.Types.ObjectId.isValid(userId)) {
                return res.status(400).json({
                    message: "Invalid user ID"
                });
            }

            const user = await User.findById(userId);

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            const existingMembership = await Membership.findOne({
                userId,
                workspaceId
            });

            if (existingMembership) {
                if (existingMembership.isActive) {
                    return res.status(409).json({
                        message: "User is already a member"
                    });
                }

                existingMembership.isActive = true;
                existingMembership.role = "member";

                await existingMembership.save();

                return res.status(200).json({
                    message: "Member reactivated successfully"
                });
            }

            await Membership.create({
                userId,
                workspaceId,
                role: "member"
            });

            return res.status(201).json({
                message: "Member added successfully"
            });

        } catch (error) {
            console.error("Add member error:", error);

            return res.status(500).json({
                message: "Failed to add member"
            });
        }
    }
);

 // GET WORKSPACE MEMBERS
router.get(
    "/:workspaceId/members",
    authMiddleware,
    workspaceAccessMiddleware("manager"),
    async (req: Request, res: Response) => {
        try {
            const workspaceId = String(req.params.workspaceId);

            const memberships = await Membership.find({
                workspaceId,
                isActive: true
            })
            .populate("userId", "name email")
            .select("userId role isActive createdAt");

            return res.status(200).json({
                message: "Workspace members fetched successfully",
                members: memberships
            });

        } catch (error) {
            console.error("Get workspace members error:", error);

            return res.status(500).json({
                message: "Failed to fetch workspace members"
            });
        }
    }
);

 // CHANGE MEMBER ROLE

router.patch(
    "/:workspaceId/members/:userId",
    authMiddleware,
    workspaceAccessMiddleware("manager"),
    async (req: Request, res: Response) => {
        try {
            const workspaceId = String(req.params.workspaceId);
            const userId = String(req.params.userId);
            const { role } = req.body;

            if (!["manager", "member"].includes(role)) {
                return res.status(400).json({
                    message: "Role must be manager or member"
                });
            }

            const workspace = await Workspace.findById(workspaceId);

            if (!workspace) {
                return res.status(404).json({
                    message: "Workspace not found"
                });
            }

            if (workspace.createdBy.toString() === userId) {
                return res.status(403).json({
                    message: "Cannot change the workspace creator's role"
                });
            }

            const membership = await Membership.findOne({
                workspaceId,
                userId,
                isActive: true
            });

            if (!membership) {
                return res.status(404).json({
                    message: "Active member not found"
                });
            }

            membership.role = role;
            await membership.save();

            return res.status(200).json({
                message: "Member role updated successfully",
                membership
            });

        } catch (error) {
            console.error("Change member role error:", error);

            return res.status(500).json({
                message: "Failed to update member role"
            });
        }
    }
);

 // REMOVE MEMBER
router.delete(
    "/:workspaceId/members/:userId",
    authMiddleware,
    workspaceAccessMiddleware("manager"),
    async (req: Request, res: Response) => {
        try {
            const workspaceId = String(req.params.workspaceId);
            const userId = String(req.params.userId);

            if (!mongoose.Types.ObjectId.isValid(userId)) {
                return res.status(400).json({
                    message: "Invalid user ID"
                });
            }

            if (userId === req.user!.userId) {
                return res.status(400).json({
                    message: "You cannot remove yourself as manager"
                });
            }

            const membership = await Membership.findOne({
                workspaceId,
                userId,
                isActive: true,
                role: "member"
            });

            if (!membership) {
                return res.status(404).json({
                    message: "Active member not found"
                });
            }

            membership.isActive = false;
            await membership.save();

            return res.status(200).json({
                message: "Member removed successfully"
            });

        } catch (error) {
            console.error("Remove member error:", error);

            return res.status(500).json({
                message: "Failed to remove member"
            });
        }
    }
);

export default router;
