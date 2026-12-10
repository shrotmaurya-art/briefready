import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/modules/*/*"],
              message:
                "import other modules only through their index file; inside a module use relative imports.",
            },
            {
              group: ["@/server-core/supabase/admin"],
              message:
                "Import supabase admin only in allow-listed server-core and service files.",
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "src/server-core/activity.ts",
      "src/modules/collab/progress/**/*.{ts,tsx}",
      "src/modules/collab/resources/**/*.{ts,tsx}",
      "scripts/**/*.{ts,tsx,mjs}",
      "tests/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/modules/*/*"],
              message:
                "import other modules only through their index file; inside a module use relative imports.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
