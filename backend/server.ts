
import "dotenv/config";
import express, { Request, Response } from "express";
import cors from "cors";

import connectDB from "./config/database";

import authRoutes from "./routes/authRoutes";
import testRoutes from "./routes/testRoutes";
import pantryRoutes from "./routes/pantryRoutes";
import favoriteMealRoutes from "./routes/favoriteMealRoutes";
import groceryListRoutes from "./routes/groceryListRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";
import notificationRoutes from "./routes/notificationRoutes";
import workspaceRoutes from "./routes/workspaceRoutes";
import aiRoutes from "./routes/aiRoutes";

import {
    checkExpiryNotifications,
    startExpiryNotificationScheduler
} from "./Services/expiryNotificationService";

const app = express();
const allowedOrigins = [
    "http://localhost:3001",
    "http://localhost:3000",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// Routes
app.use("/test", testRoutes);
app.use("/auth", authRoutes);
app.use("/pantry", pantryRoutes);
app.use("/favorite-meals", favoriteMealRoutes);
app.use("/grocery-lists", groceryListRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/notifications", notificationRoutes);
app.use("/workspaces", workspaceRoutes);
app.use("/ai", aiRoutes);

// Home
app.get("/", (req: Request, res: Response) => {
    res.send("Welcome to Recipe Radar!");
});

// Start server after connecting to MongoDB
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 3000;

        startExpiryNotificationScheduler();
        void checkExpiryNotifications();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

startServer();
