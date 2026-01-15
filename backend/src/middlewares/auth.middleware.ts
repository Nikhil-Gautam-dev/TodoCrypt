import { Request, Response, NextFunction } from "express";
import { TokenService } from "../services/token.service";
import { logger } from "../utils/logger";



export class AuthMiddleware {


    public static verifyToken(
        req: Request,
        res: Response,
        next: NextFunction
    ): Response | void {
        try {
            const authHeader = req.headers.authorization;

            if (!authHeader || !authHeader.startsWith("Bearer ")) {
                return res.status(401).json({
                    success: false,
                    message: "Authorization token missing",
                });
            }


            const token = authHeader.split(" ")[1];
            const tokenService = TokenService.getInstance();
            const payload = tokenService.verifyToken(token);

            (req as any).user = {
                userId: payload.userId,
            };

            next();
        } catch (error) {
            logger.error("verifyToken: " + error)
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token",
            });
        }
    }
}
