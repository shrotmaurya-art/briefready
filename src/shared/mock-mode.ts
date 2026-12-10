export function isMockEnabled(moduleName: string): boolean {
  if (process.env.NODE_ENV === "production") {
    return false;
  }

  const value = process.env.MOCK_MODE ?? "";
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .includes(moduleName);
}
