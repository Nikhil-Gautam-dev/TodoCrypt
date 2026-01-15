import jwt, { SignOptions } from "jsonwebtoken";
import { EnvConfig } from "../config/env";

export interface JwtPayload {
    userId: string;
}

export class TokenService {
    private static instance: TokenService;
    private readonly secret: string;

    private constructor() {
        this.secret = EnvConfig.getInstance().config.JWT_SECRET;
    }

    public static getInstance(): TokenService {
        if (!TokenService.instance) {
            TokenService.instance = new TokenService();
        }
        return TokenService.instance;
    }

    public generateToken(
        payload: JwtPayload,
        options: SignOptions = { expiresIn: "1h" }
    ): string {
        return jwt.sign(payload, this.secret, options);
    }

    public verifyToken(token: string): JwtPayload {
        return jwt.verify(token, this.secret) as JwtPayload;
    }
}
