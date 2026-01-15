import { Router } from "express";
import { TodoController } from "../controllers/todo.controller";
import { AuthMiddleware } from "../middlewares/auth.middleware";

export default function createTodoRouter() {
    const todoRouter = Router();
    const controller = new TodoController();

    todoRouter.use(AuthMiddleware.verifyToken);

    todoRouter.route("/")
        .post(controller.createTodo)
        .get(controller.getMyTodos);

    todoRouter.route("/:id")
        .get(controller.getTodoById)
        .put(controller.updateTodo)
        .delete(controller.deleteTodo);

    todoRouter.route("/complete/:id")
        .post(controller.toggleComplete);

    return todoRouter;
}
