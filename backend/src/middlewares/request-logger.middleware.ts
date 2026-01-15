import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

interface RequestLoggingData {
    method: string;
    url: string;
    userAgent?: string;
    ip: string;
    timestamp: string;
    requestId: string;
}

interface ResponseLoggingData {
    statusCode: number;
    responseTime: number;
    contentLength?: string;
    requestId: string;
}

// Generate a simple request ID
const generateRequestId = (): string => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

export const requestLoggerMiddleware = (req: Request, res: Response, next: NextFunction): void => {
    const startTime = Date.now();
    const requestId = generateRequestId();

    // Add request ID to request object for potential use in other middlewares
    (req as any).requestId = requestId;

    // Log incoming request
    const requestData: RequestLoggingData = {
        method: req.method,
        url: req.originalUrl || req.url,
        userAgent: req.get('User-Agent'),
        ip: req.ip || req.connection.remoteAddress || 'unknown',
        timestamp: new Date().toISOString(),
        requestId
    };

    logger.info(`Incoming Request - ${requestData.method} ${requestData.url}`, {
        requestId: requestData.requestId,
        method: requestData.method,
        url: requestData.url,
        userAgent: requestData.userAgent,
        ip: requestData.ip,
        timestamp: requestData.timestamp
    });

    // Override res.end to capture response information
    const originalEnd = res.end;
    res.end = function (this: Response, chunk?: any, encoding?: any, cb?: (() => void)): Response {
        const endTime = Date.now();
        const responseTime = endTime - startTime;

        // Log outgoing response
        const responseData: ResponseLoggingData = {
            statusCode: res.statusCode,
            responseTime,
            contentLength: res.get('Content-Length'),
            requestId
        };

        const logLevel = res.statusCode >= 400 ? 'error' : res.statusCode >= 300 ? 'warn' : 'info';

        logger.log(logLevel, `Outgoing Response - ${requestData.method} ${requestData.url} ${res.statusCode}`, {
            requestId: responseData.requestId,
            method: requestData.method,
            url: requestData.url,
            statusCode: responseData.statusCode,
            responseTime: responseData.responseTime,
            contentLength: responseData.contentLength
        });

        // Call the original end function and return the result
        return originalEnd.call(this, chunk, encoding, cb);
    };

    next();
};