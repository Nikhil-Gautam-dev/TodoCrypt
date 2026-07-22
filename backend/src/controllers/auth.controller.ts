import { Request, Response } from "express";
import { Collection } from "mongodb";
import bcrypt from "bcryptjs";

import { IUser } from "../models/user.model";
import { EncryptedMongoClient } from "../config/db";
import { TokenService } from "../services/token.service";
import { AuditService } from "../services/audit.service";
import { logger } from "../utils/logger"

export class AuthController {
    private userCollection: Collection<IUser>;
    private tokenService: TokenService;
    private auditService: AuditService;

    constructor() {
        this.userCollection = EncryptedMongoClient
            .getInstance()
            .getCollection<IUser>("users");

        this.tokenService = TokenService.getInstance();
        this.auditService = AuditService.getInstance();
    }

    /**
     * POST /signup
     */
    public signup = async (req: Request, res: Response): Promise<Response> => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Email and password are required",
                });
            }

            const existingUser = await this.userCollection.findOne({ email });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "User already exists",
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const user: IUser = {
                email,
                password: hashedPassword,
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            const result = await this.userCollection.insertOne(user);
            const newUserId = String(result.insertedId);

            await this.auditService.logEvent({
                userId: newUserId,
                action: "USER_SIGNUP",
                status: "SUCCESS",
                ipAddress: req.ip,
                userAgent: req.get("User-Agent"),
                details: `Registered account with email: ${email}`,
            });

            return res.status(201).json({
                success: true,
                userId: result.insertedId,
            });
        } catch (error) {
            logger.error("Signup error:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    };

    /**
     * POST /login
     */
    public login = async (req: Request, res: Response): Promise<Response> => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Email and password are required",
                });
            }

            const user = await this.userCollection.findOne({ email });

            if (!user) {
                await this.auditService.logEvent({
                    action: "USER_LOGIN_FAILED",
                    status: "FAILURE",
                    ipAddress: req.ip,
                    userAgent: req.get("User-Agent"),
                    details: `Failed login attempt for non-existent user: ${email}`,
                });

                return res.status(401).json({
                    success: false,
                    message: "Invalid credentials",
                });
            }

            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                await this.auditService.logEvent({
                    userId: String(user._id),
                    action: "USER_LOGIN_FAILED",
                    status: "FAILURE",
                    ipAddress: req.ip,
                    userAgent: req.get("User-Agent"),
                    details: `Failed login attempt (wrong password) for: ${email}`,
                });

                return res.status(401).json({
                    success: false,
                    message: "Invalid credentials",
                });
            }

            const token = this.tokenService.generateToken({
                userId: String(user._id),
            });

            await this.auditService.logEvent({
                userId: String(user._id),
                action: "USER_LOGIN_SUCCESS",
                status: "SUCCESS",
                ipAddress: req.ip,
                userAgent: req.get("User-Agent"),
                details: `Successfully authenticated session for: ${email}`,
            });

            return res.status(200).json({
                success: true,
                token,
            });
        } catch (error) {
            logger.error("Login error:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    };
}
