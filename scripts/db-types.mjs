import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const outputPath = path.join("src", "shared", "types", "database.types.ts");
mkdirSync(path.dirname(outputPath), { recursive: true });

const command = process.platform === "win32" ? "npx.cmd" : "npx";
const result = spawnSync(
  command,
  ["supabase", "gen", "types", "typescript", "--linked"],
  { encoding: "utf8" },
);

if (result.error) {
  throw result.error;
}
if (result.status !== 0) {
  process.stderr.write(result.stderr || "Failed to generate database types.\n");
  process.exit(result.status ?? 1);
}

writeFileSync(outputPath, result.stdout, "utf8");
