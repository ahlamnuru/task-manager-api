router.post("/", validate(checkProject), (req, res) => {
  const trimmedName = req.body.name.trim();
  if (db.projects.some((p) => p.name === trimmedName)) {
    throw new HttpError(409, "Project name already exists");
  }
  const project = {
    id: db.nextProjectId++,
    name: trimmedName,
    createdAt: new Date().toISOString(),
  };
  db.projects.push(project);
  res.status(201).json(project);
});

res.location(`/projects/${project.id}`);
res.status(201).json(project);

router.patch(
  "/:projectId",
  validate((body) => checkProject(body, { partial: true })),
  (req, res) => {
    if (
      db.projects.some(
        (p) => p.name === req.body.name.trim() && p.id !== req.project.id,
      )
    ) {
      throw new HttpError(409, "Project name already exists");
    }
    req.project.name = req.body.name.trim();
    res.json(req.project);
  },
);
