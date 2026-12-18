import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Scripts / seeds / données : hors périmètre app → ne pollue plus `npm run lint` (L15).
    "scripts/**",
    "prisma/**",
    "data/**",
    ".firecrawl/**",
    // L'extension Chrome a son propre tsconfig et son propre build (extension/README.md).
    "extension/**",
    // Les worktrees de session portent une copie entière du dépôt.
    ".claude/**",
    ".playwright-mcp/**",
    "audit-task*.js",
  ]),
]);

export default eslintConfig;
