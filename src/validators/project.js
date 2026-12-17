import { Router } from "express";
import { db } from "../db.js";
import { HttpError } from "../errors.js";

const router = Router();

router.param("projectId", (req, res, next, id) => {
  req.project = db.projects.find((p) => p.id === Number(id));
  if (!req.project) {
    throw new HttpError(404, "Project not found");
  }
  next();
});
