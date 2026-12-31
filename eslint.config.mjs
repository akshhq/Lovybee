import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  { files:["ecosystem.config.cjs"], rules:{"@typescript-eslint/no-require-imports":"off"} },
  globalIgnores([".next/**", "out/**", "scripts/**", ".test-dist/**", "private/**", "media files/**"]),
  {
    rules: {
      // Local pre-converted WebP media intentionally uses standard <img>
      "@next/next/no-img-element": "off",
    },
  },
]);

export default eslintConfig;
