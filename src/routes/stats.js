import { Router } from "express";
import { db } from "../db.js";
import { withOverdue } from "../lib/tasks.js";

const router = Router();

router.get("/", (req, res) => {
  const tasks = db.tasks.map(withOverdue);

  const byStatus = { open: 0, in_progress: 0, done: 0 };
  const byPriority = { low: 0, medium: 0, high: 0 };
  for (const task of tasks) {
    byStatus[task.status]++;
    byPriority[task.priority]++;
  }

  const completionRate =
    tasks.length === 0
      ? 0
      : Math.round((byStatus.done / tasks.length) * 100) / 100;

  res.json({
    projects: db.projects.length,
    tasks: tasks.length,
    byStatus,
    byPriority,
    overdue: tasks.filter((t) => t.overdue).length,
    completionRate,
  });
});

export default router;
