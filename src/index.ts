import express from "express"
import {getHealth} from "./controllers/healthController"
import { TaskController } from "./controllers/task.controller";
import { errorHandler } from "./middleware/error.middleware";
import { InMemoryTaskRepository } from "./repositories/task.repository";
import { TaskService } from "./services/task.service";

const app = express();
const PORT = 3000;

// 1. Middleware: allows Express to read incoming JSON bodies
app.use(express.json())

// 2. Composition Root (Dependency Injection wiring)
const taskRepository = new InMemoryTaskRepository();
const taskService = new TaskService(taskRepository);
const taskController = new TaskController(taskService);

// 3. Routes
app.get("/health", getHealth);
app.post("/tasks", taskController.createTask);
app.get("/tasks", taskController.getAllTasks);
app.get("/tasks/:id", taskController.getTaskById);

// 4. Global Error-Handling Middleware (MUST be registered AFTER all routes)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});