import { type Request, type Response, Router } from "express";

import { validate } from "../middleware/validate";
import { createTaskSchema, listQuerySchema, updateTaskSchema } from "../schemas";
import type { TaskService } from "../services/taskService";

type IdParams = { id: string };

export function tasksRouter(service: TaskService): Router {
  const router = Router();

  router.get("/", validate(listQuerySchema, "query"), (_req: Request, res: Response) => {
    res.json(service.list(res.locals.query));
  });

  router.post("/", validate(createTaskSchema, "body"), (_req: Request, res: Response) => {
    res.status(201).json(service.create(res.locals.body));
  });

  router.get("/:id", (req: Request<IdParams>, res: Response) => {
    res.json(service.getById(req.params.id));
  });

  router.patch(
    "/:id",
    validate(updateTaskSchema, "body"),
    (req: Request<IdParams>, res: Response) => {
      res.json(service.update(req.params.id, res.locals.body));
    },
  );

  router.delete("/:id", (req: Request<IdParams>, res: Response) => {
    service.remove(req.params.id);
    res.status(204).end();
  });

  return router;
}
