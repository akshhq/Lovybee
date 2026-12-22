import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "scripts/**", ".test-dist/**", "private/**", "media files/**"]),
  {
    rules: {
      // Static export with unoptimized pre-converted WebP images intentionally uses standard <img>
      "@next/next/no-img-element": "off",
    },
  },
]);

export default eslintConfig;
