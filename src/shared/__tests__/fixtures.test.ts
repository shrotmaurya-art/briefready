import { describe, expect, it } from "vitest";
import type { z } from "zod";

type FixtureEntry = {
  name: string;
  data: unknown;
  schema: z.ZodTypeAny;
};

type RegistryModule = {
  [key: string]: FixtureEntry[];
};

const registryModules = import.meta.glob<RegistryModule>(
  "../fixtures/registry.*.ts",
  { eager: true },
);

describe("shared fixtures", () => {
  const registries = Object.entries(registryModules);

  it("discovers at least one fixture registry", () => {
    expect(registries.length).toBeGreaterThan(0);
  });

  for (const [path, mod] of registries) {
    const entries = Object.values(mod).find((value) => Array.isArray(value)) as
      | FixtureEntry[]
      | undefined;

    it(`loads registry ${path}`, () => {
      expect(entries).toBeDefined();
      expect(entries?.length ?? 0).toBeGreaterThan(0);
    });

    for (const entry of entries ?? []) {
      it(`${path} :: ${entry.name} matches schema`, () => {
        const result = entry.schema.safeParse(entry.data);
        if (!result.success) {
          throw new Error(
            `${entry.name} failed schema validation:\n${JSON.stringify(result.error.issues, null, 2)}`,
          );
        }
        expect(result.success).toBe(true);
      });
    }
  }
});
