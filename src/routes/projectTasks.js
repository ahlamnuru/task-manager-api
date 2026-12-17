import {Router} from "express";

const router = Router({ mergeParams: true });
const now = new Date().toISOString();
const tasks = [
  { id: 1, projectId: 1, title: "Design homepage", completed: false, createdAt: now },
  { id: 2, projectId: 1, title: "Implement authentication", completed: false, createdAt: now },
];

router.get("/", (req, res) => {
  const projectTasks = tasks.filter((task) => task.projectId === req.project.id);
  res.json(projectTasks);
});

router.post("/", (req, res) => {
  const newTask = {
    id: tasks.length + 1,
    projectId: req.project.id,
    title: req.body.title,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  tasks.push(newTask);
  res.status(201).json(newTask);
});

export default router;  