import { requireCatalogueApproval } from "./ops/catalogue.mjs";

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

if(process.env.NEXT_PUBLIC_SITE_URL && process.env.NEXT_PUBLIC_SITE_URL!=="https://lovybee.com")
  throw Error("Unexpected canonical origin");
const mode=process.env.NEXT_PUBLIC_WOO_CATALOG_MODE;
const origin=process.env.NEXT_PUBLIC_WOO_CATALOG_ORIGIN;
const stage=(mode==="staging-read"||mode==="staging-checkout") &&
  (origin==="https://staging.lovybee.com"||origin==="https://staging.example.test");
const handoff=process.env.LB_DOMAIN_VALIDATED==="yes" && mode==="production-handoff" && process.env.LB_HANDOFF_APPROVED==="yes";
const production=(mode==="production-read"||handoff)&&origin==="https://store.lovybee.com"&&
  process.env.NEXT_PUBLIC_SITE_URL==="https://lovybee.com"&&process.env.LB_RELEASE_APPROVED==="yes"&&
  !!process.env.LB_VALIDATED_SNAPSHOT;
if((mode||origin)&&!stage&&!production)throw Error("Unapproved Woo configuration");
if(process.env.NEXT_PUBLIC_WOO_MODE)throw Error("Legacy pilot mode is disabled");
for (const key of ["NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION","NEXT_PUBLIC_BING_SITE_VERIFICATION"]) {
  if (process.env[key] && !/^[a-zA-Z0-9_-]{8,128}$/.test(process.env[key]))
    throw Error("Use only the public verification code for "+key);
}
const contact=process.env.LB_VALIDATED_CONTACT;
if(contact&&(!(production||stage)||contact!==origin+"/wp-json/lovybee/v1/contact"))throw Error("Unapproved contact endpoint");

const catalogue = Boolean(process.env.LB_CATALOGUE_DIGEST);
if (catalogue) {
  // Only the validated build wrapper normalizes the approval to 1.
  requireCatalogueApproval(process.env, process.env.LB_CATALOGUE_DIGEST, "1");
}
const allowIndexing = catalogue || (production && process.env.LB_DOMAIN_VALIDATED==="yes" && process.env.LB_INDEX_APPROVED==="1");

/** @type {import("next").NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  experimental: { cpus: 2 },
  async redirects() {
    return [
      ...["/","/:path+/","/:path+"].map(source => ({
        source, has:[{type:"host", value:"www\\.lovybee\\.com"}],
        destination:"https://lovybee.com"+source, permanent:true,
      })),
      { source:"/beauty-lifestyle/collection/", has:[{type:"query",key:"subcategory",value:"keychains"}],
        destination:"/lifestyle/collection/", permanent:true },
      ...[["3d-creations","lifestyle"],["beauty-lifestyle","skin-care-beauty"]].flatMap(([old, current]) =>
        ["","collection/"].map(path => ({
          source: "/" + old + "/" + path, destination: "/" + current + "/" + path, permanent:true,
        }))),
    ];
  },
  async headers() {
    const noIndex = {key:"X-Robots-Tag",value:"noindex, nofollow"};
    const privateHeaders = [noIndex,{key:"Cache-Control",value:"private, no-store, max-age=0"}];
    return [
      {source:"/:path*",headers:[
        {key:"X-Content-Type-Options",value:"nosniff"},
        {key:"X-Frame-Options",value:"DENY"},
        {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
        {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},
        {key:"Content-Security-Policy",value:"base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'"},
        ...(allowIndexing ? [] : [noIndex]),
      ]},
      ...["account","cart","checkout","wishlist","product","orders","webhooks","api"].map(path=>({
        source:"/"+path+"/:path*", headers:privateHeaders,
      })),
      ...["privacy-policy","shipping-returns","terms","admin","search","llms.txt","llms-full.txt"].map(path=>({
        source:"/"+path+"/:path*", headers:[noIndex],
      })),
      ...["q","category","subcategory","attribute","value","sort","stock","min","max","variant","group","shelf","item","type","page","s"].map(key=>({
        source:"/:path*", has:[{type:"query",key}], headers:[noIndex],
      })),
      {source:"/images/:path*",headers:[{key:"Cache-Control",value:"public, max-age=3600, must-revalidate"}]},
    ];
  },
  env: {
    LOVYBEE_INSTAGRAM_VERIFIED: process.env.LB_INSTAGRAM_VERIFIED==="yes"?"1":"0",
    LOVYBEE_HANDOFF: production&&handoff?"1":"0",
    LOVYBEE_DISCOVERY: process.env.LB_VALIDATED_SNAPSHOT || "",
    LOVYBEE_CONTACT: process.env.LB_VALIDATED_CONTACT || "",
    LOVYBEE_INDEXING: allowIndexing?"1":"0",
  },
  trailingSlash: true,
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
