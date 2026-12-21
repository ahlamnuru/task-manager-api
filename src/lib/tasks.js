import { HttpError } from "../errors.js";

const STATUSES = ["open", "in_progress", "done"];
const PRIORITIES = ["low", "medium", "high"];
const SORT_FIELDS = ["createdAt", "dueDate", "priority"];
const RANK = { low: 1, medium: 2, high: 3 };

export function cleanTags(tags) {
  return [...new Set(tags.map((t) => t.trim().toLowerCase()))];
}

export function withOverdue(task) {
  const today = new Date().toISOString().slice(0, 10);
  const overdue =
    task.dueDate !== null && task.dueDate < today && task.status !== "done";
  return { ...task, overdue };
}

function checkQuery(query) {
  const problems = [];
  const { status, priority, tag, overdue, q, sort, page, limit } = query;

  if (status !== undefined && !STATUSES.includes(status)) {
    problems.push({
      field: "status",
      message: "status must be open, in_progress or done",
    });
  }
  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    problems.push({
      field: "priority",
      message: "priority must be low, medium or high",
    });
  }
  if (tag !== undefined && typeof tag !== "string") {
    problems.push({ field: "tag", message: "tag must be one word" });
  }
  if (overdue !== undefined && overdue !== "true") {
    problems.push({ field: "overdue", message: "overdue must be true" });
  }
  if (q !== undefined && typeof q !== "string") {
    problems.push({ field: "q", message: "q must be text" });
  }
  if (sort !== undefined) {
    const field = typeof sort === "string" ? sort.replace(/^-/, "") : "";
    if (!SORT_FIELDS.includes(field)) {
      problems.push({
        field: "sort",
        message:
          "sort must be createdAt, dueDate or priority (put - in front to reverse)",
      });
    }
  }
  if (page !== undefined && !/^[1-9]\d*$/.test(page)) {
    problems.push({
      field: "page",
      message: "page must be a whole number of 1 or more",
    });
  }
  if (
    limit !== undefined &&
    (!/^\d+$/.test(limit) || Number(limit) < 1 || Number(limit) > 50)
  ) {
    problems.push({
      field: "limit",
      message: "limit must be a whole number from 1 to 50",
    });
  }

  return problems;
}

function compare(a, b, field) {
  if (field === "priority") return RANK[a.priority] - RANK[b.priority];
  if (field === "dueDate")
    return a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0;
  return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0;
}

export function listTasks(tasks, query) {
  const problems = checkQuery(query);
  if (problems.length > 0) {
    throw new HttpError(400, "Validation failed", problems);
  }

  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 10);

  let list = tasks.map(withOverdue);

  if (query.status) list = list.filter((t) => t.status === query.status);
  if (query.priority) list = list.filter((t) => t.priority === query.priority);
  if (query.tag)
    list = list.filter((t) => t.tags.includes(query.tag.toLowerCase()));
  if (query.overdue === "true") list = list.filter((t) => t.overdue);
  if (query.q) {
    const text = query.q.toLowerCase();
    list = list.filter((t) => t.title.toLowerCase().includes(text));
  }

  if (query.sort) {
    const desc = query.sort.startsWith("-");
    const field = desc ? query.sort.slice(1) : query.sort;

    list.sort((a, b) => {
      if (field === "dueDate") {
        if (a.dueDate === null && b.dueDate === null) return 0;
        if (a.dueDate === null) return 1;
        if (b.dueDate === null) return -1;
      }
      const result = compare(a, b, field);
      return desc ? -result : result;
    });
  }

  const total = list.length;
  const totalPages = Math.ceil(total / limit);
  const data = list.slice((page - 1) * limit, page * limit);

  return { data, meta: { page, limit, total, totalPages } };
}
