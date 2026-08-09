import { Request, Response } from "express";
import { Collection, ObjectId } from "mongodb";
import { EncryptedMongoClient } from "../config/db";
import { ITodo } from "../models/todo.model";
import { AuditService } from "../services/audit.service";
import { ExplicitEncryptionService } from "../services/explicit-encryption.service";
import { logger } from "../utils/logger";

export class TodoController {
    private todoCollection: Collection<ITodo>;
    private auditService: AuditService;
    private explicitEncryptionService: ExplicitEncryptionService;

    constructor() {
        this.todoCollection = EncryptedMongoClient
            .getInstance()
            .getCollection<ITodo>("todos");
        this.auditService = AuditService.getInstance();
        this.explicitEncryptionService = ExplicitEncryptionService.getInstance();
    }

    /**
     * POST /todos
     */
    public createTodo = async (req: Request, res: Response) => {
        try {
            const { userId } = (req as any).user;
            const { title, description, secretNote, encryptionConfig } = req.body;

            if (!title || !description) {
                return res.status(400).json({
                    success: false,
                    message: "title and description are required",
                });
            }

            const timestamp = new Date();

            const processedData = await this.explicitEncryptionService.processTodoForWrite(
                title,
                description,
                secretNote,
                encryptionConfig
            );

            const todo: ITodo = {
                userId,
                title: processedData.title,
                description: processedData.description,
                secretNote: processedData.secretNote,
                encryptionConfig: processedData.encryptionConfig,
                completed: false,
                createdAt: timestamp,
                updatedAt: timestamp,
            };

            const result = await this.todoCollection.insertOne(todo);

            await this.auditService.logEvent({
                userId,
                action: "TODO_CREATED",
                status: "SUCCESS",
                ipAddress: req.ip,
                userAgent: req.get("User-Agent"),
                details: `Created todo with explicit encryption config (ID: ${result.insertedId})`,
            });

            return res.status(201).json({
                success: true,
                message: "todo created successfully",
            });
        } catch (error) {
            logger.error("createTodo:", error);
            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
            });
        }
    };

    /**
     * GET /todos
     */
    public getMyTodos = async (req: Request, res: Response) => {
        try {
            const { userId } = (req as any).user;

            const rawTodos = await this.todoCollection
                .find({ userId })
                .sort({ createdAt: -1 })
                .toArray();

            const todos = await Promise.all(
                rawTodos.map((todo) => this.explicitEncryptionService.processTodoForRead(todo))
            );

            return res.status(200).json({
                success: true,
                message: "todos fetched successfully",
                todos,
            });
        } catch (error) {
            logger.error("getMyTodos:", error);
            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
            });
        }
    };

    /**
     * GET /todos/:id
     */
    public getTodoById = async (req: Request, res: Response) => {
        try {
            const { userId } = (req as any).user;
            const { id } = req.params;

            if (!ObjectId.isValid(id as string)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid todo id",
                });
            }

            const rawTodo = await this.todoCollection.findOne({
                _id: new ObjectId(id as string),
                userId,
            });

            if (!rawTodo) {
                return res.status(404).json({
                    success: false,
                    message: "Todo not found",
                });
            }

            const todo = await this.explicitEncryptionService.processTodoForRead(rawTodo);

            return res.status(200).json({
                success: true,
                todo,
            });
        } catch (error) {
            logger.error("getTodoById:", error);
            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
            });
        }
    };

    /**
     * PUT /todos/:id
     */
    public updateTodo = async (req: Request, res: Response) => {
        try {
            const { userId } = (req as any).user;
            const { id } = req.params;
            const { title, description, secretNote, encryptionConfig } = req.body;

            if (!ObjectId.isValid(id as string)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid todo id",
                });
            }

            const updatePayload: Partial<ITodo> = {
                updatedAt: new Date(),
            };

            if (title || description || secretNote || encryptionConfig) {
                const existingTodo = await this.todoCollection.findOne({
                    _id: new ObjectId(id as string),
                    userId,
                });

                if (!existingTodo) {
                    return res.status(404).json({
                        success: false,
                        message: "Todo not found",
                    });
                }

                const currentDecrypted = await this.explicitEncryptionService.processTodoForRead(existingTodo);
                const targetTitle = title !== undefined ? title : currentDecrypted.title;
                const targetDescription = description !== undefined ? description : currentDecrypted.description;
                const targetSecretNote = secretNote !== undefined ? secretNote : currentDecrypted.secretNote;
                const targetConfig = encryptionConfig || currentDecrypted.encryptionConfig;

                const processed = await this.explicitEncryptionService.processTodoForWrite(
                    targetTitle,
                    targetDescription,
                    targetSecretNote,
                    targetConfig
                );

                updatePayload.title = processed.title;
                updatePayload.description = processed.description;
                updatePayload.secretNote = processed.secretNote;
                updatePayload.encryptionConfig = processed.encryptionConfig;
            }

            const result = await this.todoCollection.updateOne(
                { _id: new ObjectId(id as string), userId },
                { $set: updatePayload }
            );

            if (result.matchedCount === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Todo not found",
                });
            }

            await this.auditService.logEvent({
                userId,
                action: "TODO_UPDATED",
                status: "SUCCESS",
                ipAddress: req.ip,
                userAgent: req.get("User-Agent"),
                details: `Updated todo (ID: ${id})`,
            });

            return res.status(200).json({
                success: true,
                message: "Todo updated successfully",
            });
        } catch (error) {
            logger.error("updateTodo:", error);
            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
            });
        }
    };

    /**
     * DELETE /todos/:id
     */
    public deleteTodo = async (req: Request, res: Response) => {
        try {
            const { userId } = (req as any).user;
            const { id } = req.params;

            if (!ObjectId.isValid(id as string)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid todo id",
                });
            }

            const result = await this.todoCollection.deleteOne({
                _id: new ObjectId(id as string),
                userId,
            });

            if (result.deletedCount === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Todo not found",
                });
            }

            await this.auditService.logEvent({
                userId,
                action: "TODO_DELETED",
                status: "SUCCESS",
                ipAddress: req.ip,
                userAgent: req.get("User-Agent"),
                details: `Deleted encrypted todo (ID: ${id})`,
            });

            return res.status(200).json({
                success: true,
                message: "Todo deleted successfully",
            });
        } catch (error) {
            logger.error("deleteTodo:", error);
            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
            });
        }
    };

    /**
     * POST /todos/complete/:id
     */
    public toggleComplete = async (req: Request, res: Response) => {
        try {
            const { userId } = (req as any).user;
            const { id } = req.params;

            if (!ObjectId.isValid(id as string)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid todo id",
                });
            }

            const todo = await this.todoCollection.findOne({
                _id: new ObjectId(id as string),
                userId,
            });

            if (!todo) {
                return res.status(404).json({
                    success: false,
                    message: "Todo not found",
                });
            }

            const newCompletedState = !todo.completed;

            await this.todoCollection.updateOne(
                { _id: todo._id },
                {
                    $set: {
                        completed: newCompletedState,
                        updatedAt: new Date(),
                    },
                }
            );

            await this.auditService.logEvent({
                userId,
                action: "TODO_COMPLETED_TOGGLED",
                status: "SUCCESS",
                ipAddress: req.ip,
                userAgent: req.get("User-Agent"),
                details: `Toggled completion status to ${newCompletedState} (ID: ${id})`,
            });

            return res.status(200).json({
                success: true,
                message: "Todo completion toggled",
            });
        } catch (error) {
            logger.error("toggleComplete:", error);
            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
            });
        }
    };
}
