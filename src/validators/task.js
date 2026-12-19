const STATUSES = ["open", "in_progress", "done"];
const PRIORITIES = ["low", "medium", "high"];

function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  if (Number.isNaN(date.getTime())) return false;
  return date.toISOString().slice(0, 10) === value;
}

export function checkTask(body, { partial = false } = {}) {
  const problems = [];

  if (partial && Object.keys(body).length === 0) {
    problems.push({ field: "body", message: "send at least one field to change" });
  }

  const { title, priority, dueDate, tags, status } = body;

  if (title !== undefined || !partial) {
    const length = typeof title === "string" ? title.trim().length : 0;
    if (length < 3 || length > 100) {
      problems.push({ field: "title", message: "title must be 3 to 100 characters" });
    }
  }

  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    problems.push({ field: "priority", message: "priority must be low, medium or high" });
  }

  if (dueDate !== undefined && dueDate !== null && !isRealDate(dueDate)) {
    problems.push({ field: "dueDate", message: "dueDate must be a real date like 2026-12-31" });
  }

  if (tags !== undefined) {
    const ok =
      Array.isArray(tags) &&
      tags.length <= 5 &&
      tags.every((t) => typeof t === "string" && t.trim().length >= 1 && t.trim().length <= 20);
    if (!ok) {
      problems.push({
        field: "tags",
        message: "tags must be a list of up to 5 words, each 1 to 20 characters",
      });
    }
  }

  if (partial && status !== undefined && !STATUSES.includes(status)) {
    problems.push({ field: "status", message: "status must be open, in_progress or done" });
  }

  return problems;
}