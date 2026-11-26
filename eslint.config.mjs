import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts"]),
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      complexity: ["error", 10],
      "max-lines": ["error", { max: 250 }],
      "max-lines-per-function": ["error", { max: 60, skipBlankLines: true, skipComments: true }],
      "max-params": ["error", 4],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "no-console": "error",
    },
  },
  {
    files: ["src/engines/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["react", "react/*", "react-dom", "react-dom/*", "next", "next/*"],
              message: "src/engines must not import React or Next.js.",
            },
            {
              group: ["@/ui/*", "@/ui/**", "@/app/*", "@/app/**", "@/features/*", "@/features/**"],
              message: "src/engines cannot depend on ui, app, or features layers.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["tests/golden-vectors.test.ts", "tests/wiring.test.ts"],
    rules: {
      "no-console": "off",
      "max-lines": "off",
    },
  },
]);

export default eslintConfig;
