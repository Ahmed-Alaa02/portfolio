import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

// Flat-config equivalent of the previous `.eslintrc.json`
// (`extends: "next/core-web-vitals"`). `next lint` was removed in Next.js 16,
// so `npm run lint` runs ESLint directly.
export default defineConfig([
  ...nextVitals,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
