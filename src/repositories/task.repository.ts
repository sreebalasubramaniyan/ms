import {Task} from "../model/task.model";


// 1. The interface (universal plug / job description)
export interface ITaskRepository{
    save(taks: Task): Promise<Task>;
    findById(id: string): Promise<Task | null>;
    findAll(): Promise<Task[]>;
}

// 2. In memeroy implementataion

export class InMemoryTaskRepository implements ITaskRepository {
    private tasks: Map<string, Task> = new Map();

    async save(task: Task): Promise<Task> {
        this.tasks.set(task.id, task);
        return task;
    }

    async findById(id: string): Promise<Task | null> {
        const task = this.tasks.get(id);
        return task ?? null; // converts undefined into null if not found
    }
    
    async findAll(): Promise<Task[]>{
        return Array.from(this.tasks.values());
    }
}