
import express, { Request, Response } from "express";
import mongoose from "mongoose";
import Notification from "../models/notification";
import authMiddleware from "../middleware/authMiddleware";

const router = express.Router();

const notificationTypes = ["expiry", "grocery", "system"];

// CREATE NOTIFICATION
router.post("/", authMiddleware, async (req: Request, res: Response) => {
    try {
        const { title, message, type } = req.body;

        if (
            typeof title !== "string" || !title.trim() ||
            typeof message !== "string" || !message.trim() ||
            !type
        ) {
            return res.status(400).json({
                message: "Title, message and type are required"
            });
        }

        if (!notificationTypes.includes(type)) {
            return res.status(400).json({
                message: "Type must be expiry, grocery or system"
            });
        }

        const notification = new Notification({
            title: title.trim(),
            message: message.trim(),
            type,
            userId: req.user!.userId
        });

        await notification.save();

        return res.status(201).json({
            message: "Notification created successfully",
            notification
        });

    } catch (error) {
        console.error("Create notification error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

// GET USER NOTIFICATIONS
router.get("/", authMiddleware, async (req: Request, res: Response) => {
    try {
        const notifications = await Notification.find({
            userId: req.user!.userId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Notifications retrieved successfully",
            notifications
        });

    } catch (error) {
        console.error("Get notifications error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

// MARK NOTIFICATION AS READ
router.patch("/:id/read", authMiddleware, async (req: Request, res: Response) => {
    try {
        const notificationId = String(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(notificationId)) {
            return res.status(400).json({
                message: "Invalid notification ID"
            });
        }

        const notification = await Notification.findOneAndUpdate(
            {
                _id: notificationId,
                userId: req.user!.userId
            },
            {
                $set: {
                    isRead: true
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        console.error("Mark notification as read error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
});

export default router;
