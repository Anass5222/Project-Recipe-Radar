import { Request, Response, NextFunction } from "express";

const roleMiddleware = (...allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {

        if (!req.user) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        const user = req.user as { role?: string };

        if (!user.role || !allowedRoles.includes(user.role)) {
            return res.status(403).json({
                message: "Access forbidden. Insufficient permissions."
            });
        }

        next();
    };
};

export default roleMiddleware;
