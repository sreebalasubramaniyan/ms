import {randomUUID} from "crypto"
import {createTaskDto, Task} from "../model/task.model"
import {ITaskRepository} from "../repositories/task.repository"

// Custom Domain Error so our Controller / Error Middleware knows this is a 404
export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export class TaskService {
    // Dependency Injection
    constructor(private readonly taskRepo: ITaskRepository) {}
    
    // kind of actual function for crating the task itself
    async createTask(dto: createTaskDto): Promise<Task> {
    const newTask: Task = {
      id: randomUUID(), // Built-in Node.js UUID generator
      title: dto.title.trim(),
      description: dto.description?.trim(),
      status: "PENDING",
      createdAt: new Date().toISOString(),
    };

    return await this.taskRepo.save(newTask);
  }
  async getTaskById(id: string): Promise<Task> {
    const task = await this.taskRepo.findById(id);

    if (!task) {
      throw new NotFoundError(`Task with ID '${id}' was not found`);
    }

    return task;
  }

  async getAllTasks(): Promise<Task[]> {
    return await this.taskRepo.findAll();
  }
}