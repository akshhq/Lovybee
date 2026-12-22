import type { NextConfig } from "next";
import { existsSync } from "node:fs";

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

const sample = process.env.NEXT_PUBLIC_LOVYBEE_LOCAL_SAMPLE === "1";
if (sample && !existsSync("private/local-fixtures/LocalDemo.tsx")) throw Error("Private local review fixtures are unavailable in this checkout.");
const nextConfig: NextConfig = {
  output: "export",
  // Resolve the sample implementation only for explicitly requested local builds.
  turbopack: {
    resolveAlias: {
      "@/components/LocalDemo": sample
        ? "./private/local-fixtures/LocalDemo.tsx" : "./src/components/LocalDemo.tsx",
    },
  },
  trailingSlash: true,
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
