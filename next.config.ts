import type { NextConfig } from "next";


const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

const mode=process.env.NEXT_PUBLIC_WOO_CATALOG_MODE;
const origin=process.env.NEXT_PUBLIC_WOO_CATALOG_ORIGIN;
const stage=(mode==="staging-read"||mode==="staging-checkout") &&
  (origin==="https://staging.lovybee.com"||origin==="https://staging.example.test");
const production=mode==="production-read"&&origin==="https://store.lovybee.com"&&
  process.env.NEXT_PUBLIC_SITE_URL==="https://lovybee.com"&&process.env.LB_RELEASE_APPROVED==="yes"&&
  !!process.env.LB_VALIDATED_SNAPSHOT;
if((mode||origin)&&!stage&&!production)throw Error("Unapproved Woo configuration");
if(process.env.NEXT_PUBLIC_WOO_MODE)throw Error("Legacy pilot mode is disabled");
const contact=process.env.LB_VALIDATED_CONTACT;
if(contact&&(!(production||stage)||contact!==origin+"/wp-json/lovybee/v1/contact"))throw Error("Unapproved contact endpoint");

const nextConfig: NextConfig = {
  output: "export",
  env: {
    LOVYBEE_DISCOVERY: process.env.LB_VALIDATED_SNAPSHOT || "",
    LOVYBEE_CONTACT: process.env.LB_VALIDATED_CONTACT || "",
    LOVYBEE_INDEXING: production&&process.env.LB_INDEX_APPROVED==="1"?"1":"0",
  },
  trailingSlash: true,
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
