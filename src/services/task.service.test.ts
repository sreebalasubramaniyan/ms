//
// 1. describe("Calculator", () => {
//     // All calculator tests go inside here
// });

// 2. it ("should add two numbers coorectly" () => {})
// 3. expect(acutalValue).toBe(expectedValue)
/// .toBe(value) -> compaires two values
// .toEqual(obj) -> comparies two objects or arrays with the same field
// .toBeDefined() -> checking that a value exists 
// .teBeNull() -> checking the value is null
// .rejects.toThrow()

import { TaskController } from "../controllers/task.controller";
import { errorHandler } from "../middleware/error.middleware";
import { InMemoryTaskRepository, ITaskRepository} from "../repositories/task.repository";
import { TaskService } from "../services/task.service";
import { describe, expect, it,vi,beforeEach} from "vitest";
import { Task } from "../model/task.model";
import {NotFoundError } from "../services/task.service";

describe("Task Service", ()=>{
it("should create a task asynchronously", async () => {
  // Arrange
  const repo = new InMemoryTaskRepository();
  const service = new TaskService(repo);

  // Act (use 'await' because createTask is async!)
  const task = await service.createTask({ title: "  Learn Vitest  " });

  // Assert
  expect(task.id).toBeDefined();
  expect(task.title).toBe("Learn Vitest");
  expect(task.status).toBe("PENDING");
  expect(task.createdAt).toBeDefined();
});
});

// Mocking, Stubbing and Spying


// basic syntax for creating and controlling a fake function

// vi.fn() - create an empty fake funcion(spy)

// const fakeSave = vi.fn();
// mockResolvedValue(data) - Tell the fake async function what to return ?
// makes the fake function return a resovled provmise with whatever object you specify

const fakeFindById = vi.fn().mockResolvedValue({
 id: "123",
  title: "Mocked Task",
  status: "PENDING",
  createdAt: "2026-12-15T00:00:00.000Z",
});

// simulate a database crash ??
// makes the fake async function fail so you can test how your service handles crashes

const fakeSave = vi.fn().mockRejectedValue(new Error("DB connection lost"));

// verifying ??
/// after calling your sevice, you can assert that it called the repo ??
// toHaveBeenCalled
// expect(mockRepo.save).toHaveBeenCalledTimes(1);
// vi.fn() -> fakeFunction
// vi.fn().mockResolvedValue()
// vi.fin().mockRejectedValue()


// resetting mocks between 
// mockRepo.save()
// if test1 calls it and test2 calls it, so the mockRepo.save will remember the 
// test1 unless you reset it ?

// beforeEach(()=>{}) runs beore every single it()

describe("TaskService (with Mocked Repository)", () => {
  // Typed mock object matching ITaskRepository
  let mockRepo: {
    save: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    findAll: ReturnType<typeof vi.fn>;
  };
  let service: TaskService;

  beforeEach(() => {
    // Runs fresh before EVERY test so mocks never leak state
    mockRepo = {
      save: vi.fn(),
      findById: vi.fn(),
      findAll: vi.fn(),
    };
    service = new TaskService(mockRepo as unknown as ITaskRepository);
  });
  
  // ----- Hapyy Path Tests -----
  it("should create a task, trim whitespace, and call repo.save once", async () => {
    // 1. Arrange: Tell mockRepo.save to return whatever Task object was passed to it
    mockRepo.save.mockImplementation(async (task: Task) => task);

    // 2. Act
    const result = await service.createTask({
      title: "  Master Vitest Mocking  ",
      description: "  Unit test isolation  ",
    });

    // 3. Assert: Verify output AND verify how TaskService interacted with the repo
    expect(result.id).toBeDefined();
    expect(result.title).toBe("Master Vitest Mocking");
    expect(result.description).toBe("Unit test isolation");
    expect(result.status).toBe("PENDING");
    expect(mockRepo.save).toHaveBeenCalledTimes(1);
    expect(mockRepo.save).toHaveBeenCalledWith(result);
  });

  it("should return a task when repo.findById finds a matching record", async () => {
    // 1. Arrange: Stub findById to resolve with a fake Task
    const fakeTask: Task = {
      id: "task-101",
      title: "Existing Task",
      status: "PENDING",
      createdAt: "2026-12-15T10:00:00.000Z",
    };
    mockRepo.findById.mockResolvedValue(fakeTask);

    
    // 2. Act
    const result = await service.getTaskById("task-101");

    // 3. Assert
    expect(result).toEqual(fakeTask);
    expect(mockRepo.findById).toHaveBeenCalledTimes(1);
    expect(mockRepo.findById).toHaveBeenCalledWith("task-101");
  });

  it("should return all tasks from repo.findAll", async () => {
    // 1. Arrange
    const fakeTasks: Task[] = [
      { id: "1", title: "Task One", status: "PENDING", createdAt: "2026-12-15T10:00:00.000Z" },
      { id: "2", title: "Task Two", status: "COMPLETED", createdAt: "2026-12-15T10:05:00.000Z" },
    ];
    mockRepo.findAll.mockResolvedValue(fakeTasks);

    // 2. Act
    const result = await service.getAllTasks();

    // 3. Assert
    expect(result).toEqual(fakeTasks);
    expect(mockRepo.findAll).toHaveBeenCalledTimes(1);
  });

  // --- Edge-Case & Failure-Path Tests ......
  // --- Edge-Case & Failure-Path Tests (2.3) ---

  it("should leave description undefined when optional description is omitted", async () => {
    // 1. Arrange
    mockRepo.save.mockImplementation(async (task: Task) => task);

    // 2. Act
    const result = await service.createTask({ title: "Only Title Provided" });

    // 3. Assert
    expect(result.title).toBe("Only Title Provided");
    expect(result.description).toBeUndefined();
    expect(mockRepo.save).toHaveBeenCalledTimes(1);
  });

  it("should throw NotFoundError when repo.findById returns null", async () => {
    // 1. Arrange: Simulate missing record in DB
    mockRepo.findById.mockResolvedValue(null);

    // 2. Act & 3. Assert
    await expect(service.getTaskById("non-existent-id")).rejects.toThrow(NotFoundError);
    await expect(service.getTaskById("non-existent-id")).rejects.toThrow(
      "Task with ID 'non-existent-id' was not found"
    );
    expect(mockRepo.findById).toHaveBeenCalledWith("non-existent-id");
  });

  it("should propagate error when repo.save rejects (database failure)", async () => {
    // 1. Arrange: Simulate DB crash
    mockRepo.save.mockRejectedValue(new Error("Database connection timeout"));

    // 2. Act & 3. Assert
    await expect(service.createTask({ title: "Will fail to save" })).rejects.toThrow(
      "Database connection timeout"
    );

});

});

  


// Edge-Case and Failure Path Testing
// Testing when an async function throws an Error

// if( !task){
//   throw new NotFoundError('Task with ID not found')
// }

/*
If you try to call await service.getTaskById("missing-id") normally inside a test, the thrown error will crash the test! Instead, we wrap the un-awaited Promise inside expect(...) and use .rejects.toThrow(...):

TypeScript
// Syntax for testing an async error:
await expect(service.getTaskById("missing-id")).rejects.toThrow(NotFoundError);
await expect(service.getTaskById("missing-id")).rejects.toThrow(
  "Task with ID 'missing-id' was not found"

*/


