import "dotenv/config";
import express, { Request, Response, Router } from "express";
import connectDB from "./config/database";
import authRoutes from "./routes/authRoutes";

const app = express();

app.use(express.json());
app.use("/auth", authRoutes);

// Home
app.get("/", (req: Request, res: Response) => {
    res.send("Welcome to Recipe Radar!");
});

// Start server after connecting to MongoDB
const startServer = async () => {
    try {
        await connectDB();
        const PORT = process.env.PORT || 3000;

         app.listen(PORT, () => {
          console.log(`Server is running on port ${PORT}`);
             });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};
startServer();

