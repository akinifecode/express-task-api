import express, { type Express } from "express";

import { errorHandler } from "./middleware/errorHandler";
import { InMemoryTaskRepository } from "./repository/taskRepository";
import { seedTasks } from "./repository/seed";
import { healthRouter } from "./routes/health";
import { tasksRouter } from "./routes/tasks";
import { TaskService } from "./services/taskService";

/** Build a fully-wired Express app. Each call gets its own seeded store, which
 * keeps integration tests isolated. */
export function createApp(): Express {
  const repository = new InMemoryTaskRepository();
  const service = new TaskService(repository);
  seedTasks(service);

  const app = express();
  app.use(express.json());

  app.use("/health", healthRouter());
  app.use("/api/tasks", tasksRouter(service));

  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });
  app.use(errorHandler);

  return app;
}
