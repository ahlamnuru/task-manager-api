import express from "express";
import requestId from "./middleware/requestId.js";
import logger from "./middleware/logger.js";
import errorHandler  from "./middleware/errorHandler.js";
import projectsRouter from "./validators/project.js";

const app = express();
app.use(requestId);
app.use(logger);
app.use(errorHandler);
app.use(express.json());
app.use("/projects", projectsRouter);

app.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: Math.round(process.uptime()) });
});

app.get("/boom", (req, res) => {
  throw new Error("Something broke!");
});

app.use((req, res) => {
  res.status(404).json({ error: "Not Found" });
});


export default app;
