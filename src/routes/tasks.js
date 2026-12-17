export function checkTask(body , { partial = false } = {}) {
  const problems = [];
  if (!body.title) {
    problems.push({ field: "title", message: "Title is required" });
  }
  if (!body.projectId) {
    problems.push({ field: "projectId", message: "Project ID is required" });
  }
  return problems;
}