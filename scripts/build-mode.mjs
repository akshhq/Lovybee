import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
const mode=process.argv[2];
if(!["local","release","staging"].includes(mode))throw Error("Use local, release or staging.");
const env={...process.env,NEXT_PUBLIC_LOVYBEE_LOCAL_SAMPLE:mode==="local"?"1":"0",NEXT_PUBLIC_WOO_MODE:"",NEXT_PUBLIC_WOO_TEST_ORIGIN:"",NEXT_PUBLIC_WOO_TEST_MAP:"",NEXT_PUBLIC_CONTACT_FORM_ENDPOINT:"",NEXT_PUBLIC_WOO_CATALOG_MODE:"",NEXT_PUBLIC_WOO_CATALOG_ORIGIN:"",NEXT_PUBLIC_ALLOW_INDEXING:mode==="release"?(process.env.NEXT_PUBLIC_ALLOW_INDEXING??"1"):"0"};
if(mode==="staging"){
  const origin=process.env.NEXT_PUBLIC_WOO_CATALOG_ORIGIN,kind=process.env.NEXT_PUBLIC_WOO_CATALOG_MODE;
  if(!origin||!["staging-read","staging-checkout"].includes(kind))throw Error("Set an explicit staging catalogue origin and mode.");
  const u=new URL(origin);if(u.protocol!=="https:"||u.origin!==origin||u.port||!/^(test|staging)\.[a-z0-9.-]+\.[a-z]{2,}$/.test(u.hostname))throw Error("Only an explicit HTTPS test/staging host is accepted.");
  env.NEXT_PUBLIC_WOO_CATALOG_MODE=kind;env.NEXT_PUBLIC_WOO_CATALOG_ORIGIN=origin;env.NEXT_PUBLIC_BASE_PATH="";
}
if(mode==="release"){
 env.NEXT_PUBLIC_BASE_PATH="";
 if(!env.NEXT_PUBLIC_SITE_URL && env.VERCEL_PROJECT_PRODUCTION_URL){
   const host=env.VERCEL_PROJECT_PRODUCTION_URL;
   if(!/^[a-z0-9][a-z0-9.-]+\.[a-z]{2,}$/i.test(host))throw Error("Invalid Vercel production host.");
   env.NEXT_PUBLIC_SITE_URL="https://"+host;
 }
}
const npm=process.env.npm_execpath;
if(!npm)throw Error("Invoke via npm run build:local or npm run build:release.");
const run=(bin,args)=>{const r=spawnSync(bin,args,{env,stdio:"inherit"});if(r.status!==0)process.exit(r.status??1);};
run(process.execPath,[npm,"run","build"]);
if(mode==="release")run(process.execPath,[resolve("scripts/verify-static.mjs")]);
else console.log(mode==="staging"?"STAGING ARTIFACT: never publish as production.":"LOCAL SAMPLE ARTIFACT: do not upload or publish.");
