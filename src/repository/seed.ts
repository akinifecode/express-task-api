import type { TaskService } from "../services/taskService";

/** Seed a few tasks so the API returns useful data on first run. */
export function seedTasks(service: TaskService): void {
  service.create({
    title: "Set up CI pipeline",
    description: "Add GitHub Actions for lint, typecheck, and tests.",
    status: "in_progress",
    priority: "high",
    tags: ["devops", "ci"],
    dueDate: null,
  });
  service.create({
    title: "Write API documentation",
    description: "Document all task endpoints with examples.",
    status: "todo",
    priority: "medium",
    tags: ["docs"],
    dueDate: null,
  });
  service.create({
    title: "Fix pagination edge case",
    description: "Empty page beyond the last should return an empty list.",
    status: "done",
    priority: "low",
    tags: ["bug"],
    dueDate: null,
  });
}
