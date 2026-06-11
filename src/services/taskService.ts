import { randomUUID } from "node:crypto";

import { NotFoundError } from "../errors";
import type { TaskRepository } from "../repository/taskRepository";
import type { CreateTaskInput, ListQuery, UpdateTaskInput } from "../schemas";
import type { Task } from "../types";

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}

/** Business logic for tasks, decoupled from HTTP and storage. */
export class TaskService {
  constructor(private readonly repo: TaskRepository) {}

  create(input: CreateTaskInput): Task {
    const now = new Date().toISOString();
    const task: Task = {
      id: randomUUID(),
      title: input.title,
      description: input.description,
      status: input.status,
      priority: input.priority,
      tags: input.tags,
      dueDate: input.dueDate,
      createdAt: now,
      updatedAt: now,
    };
    return this.repo.create(task);
  }

  getById(id: string): Task {
    const task = this.repo.get(id);
    if (!task) throw new NotFoundError(`Task ${id} not found`);
    return task;
  }

  list(query: ListQuery): Paginated<Task> {
    let items = this.repo.list();
    if (query.status) items = items.filter((t) => t.status === query.status);
    if (query.priority) items = items.filter((t) => t.priority === query.priority);
    if (query.tag) items = items.filter((t) => t.tags.includes(query.tag as string));
    if (query.q) {
      const needle = query.q.toLowerCase();
      items = items.filter(
        (t) =>
          t.title.toLowerCase().includes(needle) ||
          t.description.toLowerCase().includes(needle),
      );
    }
    items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const total = items.length;
    const start = (query.page - 1) * query.limit;
    return { items: items.slice(start, start + query.limit), page: query.page, limit: query.limit, total };
  }

  update(id: string, patch: UpdateTaskInput): Task {
    const updated = this.repo.update(id, patch);
    if (!updated) throw new NotFoundError(`Task ${id} not found`);
    return updated;
  }

  remove(id: string): void {
    if (!this.repo.delete(id)) throw new NotFoundError(`Task ${id} not found`);
  }
}
