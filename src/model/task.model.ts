import {z} from "zod";

// 1. Domail Mode: The full internal task stored in our system
export interface Task{
    id: string,
    title: string,
    description?: string, // make the property optional
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED",
    createdAt: string;
}

// 2. Runtime Security Guard(Zod): validates incoming POST /tasks JSON
export const CreateTaskSchema = z.object({
    title: z
        .string()
        .min(1,"Title cannot be empty")
        .max(100, "Title cannot exceed 100 chars"),
    description: z.string().max(500).optional(),
});

// 3. DTO: the exact input shape the user is allowed to send
export type createTaskDto = z.infer<typeof CreateTaskSchema>;