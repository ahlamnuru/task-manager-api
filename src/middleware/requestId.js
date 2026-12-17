import { randomUUID } from "node:crypto";

export default function requestId(req, res, next) {
  const id = randomUUID();
  req.id = id;
  res.set("X-Request-Id", id);
  next();
}
