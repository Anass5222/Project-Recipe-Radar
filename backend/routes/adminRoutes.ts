import express, { Request, Response } from "express";
import User from "../models/user";
import authMiddleware from "../middleware/authMiddleware";

const router = express.Router();

router.use(authMiddleware);

// Check that the connected user is an Admin
const checkAdmin = async (req: Request, res: Response) => {
    try {
        const userId = (req as Request & {
            user?: { userId?: string }
        }).user?.userId;

        if (!userId) {
            res.status(401).json({ message: "Unauthorized" });
            return false;
        }

        const currentUser = await User.findById(userId);

        if (!currentUser || currentUser.role !== "admin") {
            res.status(403).json({ message: "Admin access required" });
            return false;
        }

        return true;
    } catch {
        res.status(401).json({ message: "Invalid user" });
        return false;
    }
};

// GET ALL ACCOUNTS
router.get("/users", async (req: Request, res: Response) => {
    try {
        if (!await checkAdmin(req, res)) return;

        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.json({
            users: users.map((user) => ({
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role.toUpperCase(),
                is_active: user.isActive,
                created_at: user.createdAt
            }))
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to load accounts" });
    }
});

// CREATE ACCOUNT
router.post("/users", async (req: Request, res: Response) => {
    try {
        if (!await checkAdmin(req, res)) return;

        const { name, email, password, role } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const normalizedRole = String(role).toLowerCase() as
    "admin" | "manager" | "user";

        if (!["admin", "manager", "user"].includes(normalizedRole)) {
            return res.status(400).json({
                message: "Invalid role"
            });
        }

        const existingUser = await User.findOne({
            email: String(email).trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                code: "EMAIL_EXISTS",
                message: "Email already exists"
            });
        }

        const newUser = await User.create({
            name,
            email,
            password,
            role: normalizedRole
        });

        res.status(201).json({
            user: {
                id: newUser._id.toString(),
                name: newUser.name,
                email: newUser.email,
                role: newUser.role.toUpperCase(),
                is_active: newUser.isActive,
                created_at: newUser.createdAt
            }
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to create account"
        });
    }
});

export default router;
