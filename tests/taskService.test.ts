import { NotFoundError } from "../src/errors";
import { InMemoryTaskRepository } from "../src/repository/taskRepository";
import { TaskService } from "../src/services/taskService";

function makeService() {
  return new TaskService(new InMemoryTaskRepository());
}

const base = {
  title: "Task",
  description: "",
  status: "todo" as const,
  priority: "medium" as const,
  tags: [] as string[],
  dueDate: null,
};

const query = { page: 1, limit: 20 };

describe("TaskService", () => {
  it("creates a task with an id and timestamps", () => {
    const svc = makeService();
    const task = svc.create({ ...base, title: "Buy milk" });
    expect(task.id).toBeTruthy();
    expect(task.title).toBe("Buy milk");
    expect(task.status).toBe("todo");
    expect(task.createdAt).toBeTruthy();
  });

  it("returns a task by id and throws NotFound for a missing one", () => {
    const svc = makeService();
    const task = svc.create({ ...base });
    expect(svc.getById(task.id).id).toBe(task.id);
    expect(() => svc.getById("missing")).toThrow(NotFoundError);
  });

  it("filters by status, priority, tag, and free-text query", () => {
    const svc = makeService();
    svc.create({ ...base, title: "alpha", status: "todo", priority: "high", tags: ["x"] });
    svc.create({ ...base, title: "beta", status: "done", priority: "low", tags: ["y"] });

    expect(svc.list({ ...query, status: "done" }).items).toHaveLength(1);
    expect(svc.list({ ...query, priority: "high" }).items).toHaveLength(1);
    expect(svc.list({ ...query, tag: "y" }).items).toHaveLength(1);
    expect(svc.list({ ...query, q: "alph" }).items[0]?.title).toBe("alpha");
  });

  it("paginates results", () => {
    const svc = makeService();
    for (let i = 0; i < 25; i++) svc.create({ ...base, title: `t${i}` });

    const page1 = svc.list({ ...query, page: 1, limit: 10 });
    expect(page1.items).toHaveLength(10);
    expect(page1.total).toBe(25);

    const page3 = svc.list({ ...query, page: 3, limit: 10 });
    expect(page3.items).toHaveLength(5);
  });

  it("updates and removes tasks", () => {
    const svc = makeService();
    const task = svc.create({ ...base, title: "old" });

    const updated = svc.update(task.id, { title: "new", status: "done" });
    expect(updated.title).toBe("new");
    expect(updated.status).toBe("done");
    expect(updated.createdAt).toBe(task.createdAt);

    svc.remove(task.id);
    expect(() => svc.getById(task.id)).toThrow(NotFoundError);
    expect(() => svc.remove("missing")).toThrow(NotFoundError);
  });
});
