import { Router } from "express";
import { db, save } from "../db.js";
import { HttpError } from "../errors.js";
import validate from "../middleware/validate.js";
import requireKey from "../middleware/requireKey.js";
import { checkProject } from "../validators/project.js";
import projectTasks from "./projectTasks.js";

const router = Router();

router.param("projectId", (req, res, next, id) => {
  req.project = db.projects.find((p) => p.id === Number(id));
  if (!req.project) throw new HttpError(404, "Project not found");
  next();
});

router.get("/", (req, res) => {
  res.json(db.projects);
});

router.post("/", validate(checkProject), async (req, res) => {
  const name = req.body.name.trim();

  const taken = db.projects.some((p) => p.name.toLowerCase() === name.toLowerCase());
  if (taken) throw new HttpError(409, "A project with this name already exists");

  const project = {
    id: db.nextProjectId++,
    name,
    createdAt: new Date().toISOString(),
  };
  db.projects.push(project);
  await save();

  res.location(`/projects/${project.id}`).status(201).json(project);
});

router.get("/:projectId", (req, res) => {
  const taskCounts = { open: 0, in_progress: 0, done: 0 };
  for (const task of db.tasks) {
    if (task.projectId === req.project.id) taskCounts[task.status]++;
  }
  res.json({ ...req.project, taskCounts });
});

router.patch(
  "/:projectId",
  validate((body) => checkProject(body, { partial: true })),
  async (req, res) => {
    const name = req.body.name.trim();

    const taken = db.projects.some(
      (p) => p.id !== req.project.id && p.name.toLowerCase() === name.toLowerCase()
    );
    if (taken) throw new HttpError(409, "A project with this name already exists");

    req.project.name = name;
    await save();
    res.json(req.project);
  }
);

router.delete("/:projectId", requireKey, async (req, res) => {
  const id = req.project.id;
  const count = db.tasks.filter((t) => t.projectId === id).length;

  if (count > 0 && req.query.force !== "true") {
    throw new HttpError(
      409,
      `Project still has ${count} tasks. Add ?force=true to delete them too`
    );
  }

  db.tasks = db.tasks.filter((t) => t.projectId !== id);
  db.projects = db.projects.filter((p) => p.id !== id);
  await save();
  res.sendStatus(204);
});

router.use("/:projectId/tasks", projectTasks);

export default router;