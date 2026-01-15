import { Request, Response } from "express";
import { Collection, ObjectId } from "mongodb";
import { IUser } from "../models/user.model";
import { EncryptedMongoClient } from "../config/db";
import { logger } from "../utils/logger";

export class UserController {
    private userCollection: Collection<IUser>;

    constructor() {
        this.userCollection = EncryptedMongoClient
            .getInstance()
            .getCollection<IUser>("users");
    }

    /**
     * GET /user/
     */
    public getCurrentUser = async (req: Request, res: Response): Promise<Response> => {
        try {
            const { userId } = (req as any).user;

            if (!userId) {
                return res.status(403).json(
                    {
                        success: false,
                        message: "Invalid Request"
                    }
                )
            };

            const user = await this.userCollection.findOne(
                { _id: new ObjectId(userId) },
                {
                    projection: {
                        password: 0
                    }
                }
            );

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid credentials",
                });
            }

            return res.status(200).json({
                success: true,
                user,
            });


        } catch (error) {
            logger.error("getCurrentUser error: " + error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
}
