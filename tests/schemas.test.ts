import { createTaskSchema, listQuerySchema } from "../src/schemas";

describe("createTaskSchema", () => {
  it("applies sensible defaults", () => {
    const parsed = createTaskSchema.parse({ title: "Write tests" });
    expect(parsed.status).toBe("todo");
    expect(parsed.priority).toBe("medium");
    expect(parsed.tags).toEqual([]);
    expect(parsed.description).toBe("");
    expect(parsed.dueDate).toBeNull();
  });

  it("rejects an empty title", () => {
    expect(createTaskSchema.safeParse({ title: "" }).success).toBe(false);
  });

  it("rejects an invalid status", () => {
    expect(createTaskSchema.safeParse({ title: "x", status: "nope" }).success).toBe(false);
  });
});

describe("listQuerySchema", () => {
  it("coerces page and limit from strings", () => {
    const parsed = listQuerySchema.parse({ page: "2", limit: "5" });
    expect(parsed.page).toBe(2);
    expect(parsed.limit).toBe(5);
  });

  it("defaults to page 1, limit 20", () => {
    const parsed = listQuerySchema.parse({});
    expect(parsed.page).toBe(1);
    expect(parsed.limit).toBe(20);
  });
});
