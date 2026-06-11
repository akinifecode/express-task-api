import request from "supertest";

import { createApp } from "../src/app";

describe("Task API", () => {
  it("GET /health returns ok", async () => {
    const res = await request(createApp()).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("GET /api/tasks returns the seeded tasks", async () => {
    const res = await request(createApp()).get("/api/tasks");
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect(res.body.items).toHaveLength(3);
  });

  it("filters tasks by status", async () => {
    const res = await request(createApp()).get("/api/tasks?status=done");
    expect(res.status).toBe(200);
    expect(res.body.items.every((t: { status: string }) => t.status === "done")).toBe(true);
  });

  it("POST /api/tasks creates a task", async () => {
    const res = await request(createApp())
      .post("/api/tasks")
      .send({ title: "New task", priority: "high", tags: ["a", "b"] });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe("New task");
    expect(res.body.status).toBe("todo");
    expect(res.body.priority).toBe("high");
    expect(res.body.id).toBeTruthy();
  });

  it("POST /api/tasks rejects invalid input with 400", async () => {
    const res = await request(createApp()).post("/api/tasks").send({ title: "" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation failed");
    expect(res.body.details).toBeDefined();
  });

  it("GET /api/tasks/:id returns 404 for an unknown id", async () => {
    const res = await request(createApp()).get("/api/tasks/does-not-exist");
    expect(res.status).toBe(404);
  });

  it("PATCH /api/tasks/:id updates a task", async () => {
    const app = createApp();
    const created = (await request(app).post("/api/tasks").send({ title: "x" })).body;
    const res = await request(app).patch(`/api/tasks/${created.id}`).send({ status: "done" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("done");
  });

  it("DELETE /api/tasks/:id removes a task", async () => {
    const app = createApp();
    const created = (await request(app).post("/api/tasks").send({ title: "x" })).body;
    expect((await request(app).delete(`/api/tasks/${created.id}`)).status).toBe(204);
    expect((await request(app).get(`/api/tasks/${created.id}`)).status).toBe(404);
  });

  it("returns 404 for an unknown route", async () => {
    const res = await request(createApp()).get("/nope");
    expect(res.status).toBe(404);
  });
});
