export function checkProject(body, { partial = false } = {}) {
  const problems = [];

  if (partial && Object.keys(body).length === 0) {
    problems.push({ field: "body", message: "send at least one field to change" });
  }

  const { name } = body;

  // required on create. On PATCH it is only checked if it was sent
  if (name !== undefined || !partial) {
    const length = typeof name === "string" ? name.trim().length : 0;
    if (length < 2 || length > 50) {
      problems.push({ field: "name", message: "name must be 2 to 50 characters" });
    }
  }

  return problems;
}