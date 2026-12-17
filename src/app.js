import express from "express";
import requestId from "./middleware/requestId";
const logger = require("./middleware/logger");

app.use(requestId);
app.use(logger);
const app = express();

app.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: Math.round(process.uptime()) });
});

export default app;