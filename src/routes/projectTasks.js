import { Router } from "express";
import { db, save } from "../db.js";
import validate from "../middleware/validate.js";
import { checkTask } from "../validators/task.js";
import { cleanTags, listTasks, withOverdue } from "../lib/tasks.js";

// mergeParams lets this router see :projectId from the parent
const router = Router({ mergeParams: true });

router.get("/", (req, res) => {
  const tasks = db.tasks.filter((t) => t.projectId === req.project.id);
  res.json(listTasks(tasks, req.query));
});

router.post("/", validate(checkTask), async (req, res) => {
  const { title, priority, dueDate, tags } = req.body;
  const now = new Date().toISOString();

  const task = {
    id: db.nextTaskId++,
    projectId: req.project.id,
    title: title.trim(),
    status: "open",
    priority: priority ?? "medium",
    dueDate: dueDate ?? null,
    tags: cleanTags(tags ?? []),
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  };
  db.tasks.push(task);
  await save();

  res.location(`/tasks/${task.id}`).status(201).json(withOverdue(task));
});

export default router;