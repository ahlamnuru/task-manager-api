import { Router } from "express";
import { db, save } from "../db.js";
import { HttpError } from "../errors.js";
import validate from "../middleware/validate.js";
import requireKey from "../middleware/requireKey.js";
import { checkTask } from "../validators/task.js";
import { cleanTags, listTasks, withOverdue } from "../lib/tasks.js";

const router = Router();

// the allowed moves
const MOVES = {
  open: ["in_progress"],
  in_progress: ["open", "done"],
  done: ["in_progress"],
};

router.param("taskId", (req, res, next, id) => {
  req.task = db.tasks.find((t) => t.id === Number(id));
  if (!req.task) throw new HttpError(404, "Task not found");
  next();
});

router.get("/", (req, res) => {
  res.json(listTasks(db.tasks, req.query));
});

router.get("/:taskId", (req, res) => {
  res.json(withOverdue(req.task));
});

router.patch(
  "/:taskId",
  validate((body) => checkTask(body, { partial: true })),
  async (req, res) => {
    const task = req.task;
    const { title, priority, dueDate, tags, status } = req.body;

    // check the workflow first, before changing anything
    if (status !== undefined && status !== task.status) {
      if (!MOVES[task.status].includes(status)) {
        throw new HttpError(409, `Cannot move a task from ${task.status} to ${status}`);
      }
      task.status = status;
      task.completedAt = status === "done" ? new Date().toISOString() : null;
    }

    if (title !== undefined) task.title = title.trim();
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (tags !== undefined) task.tags = cleanTags(tags);

    task.updatedAt = new Date().toISOString();
    await save();
    res.json(withOverdue(task));
  }
);

router.delete("/:taskId", requireKey, async (req, res) => {
  db.tasks = db.tasks.filter((t) => t.id !== req.task.id);
  await save();
  res.sendStatus(204);
});

export default router;