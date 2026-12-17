export function checkTask(body , { partial = false } = {}) {
  const problems = [];
  if (!body.title) {
    problems.push({ field: "title", message: "Title is required" });
  }
  return problems;
}