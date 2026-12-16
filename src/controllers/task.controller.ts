import { NextFunction, Request, Response } from "express";
import { CreateTaskSchema } from "../model/task.model";
import { TaskService } from "../services/task.service";

export class TaskController {
  // Dependency Injection: receives TaskService via constructor
  constructor(private readonly taskService: TaskService) {}

  // POST /tasks
  createTask = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // 1. Runtime validation with Zod (throws ZodError if invalid)
      const dto = CreateTaskSchema.parse(req.body);

      // 2. Delegate business logic to Service
      const createdTask = await this.taskService.createTask(dto);

      // 3. Return 201 Created with the new Task
      res.status(201).json(createdTask);
    } catch (error) {
      next(error); // Forward to global errorHandler
    }
  };

  // GET /tasks/:id
  getTaskById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = String(req.params.id);
      const task = await this.taskService.getTaskById(id);
      res.status(200).json(task);
    } catch (error) {
      next(error); // Forward NotFoundError or unexpected error to errorHandler
    }
  };

  // GET /tasks
  getAllTasks = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const tasks = await this.taskService.getAllTasks();
      res.status(200).json(tasks);
    } catch (error) {
      next(error);
    }
  };
}