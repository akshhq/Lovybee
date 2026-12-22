import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
const mode=process.argv[2];
if(!["local","release"].includes(mode))throw Error("Use local or release.");
const env={...process.env,NEXT_PUBLIC_LOVYBEE_LOCAL_SAMPLE:mode==="local"?"1":"0",NEXT_PUBLIC_WOO_MODE:"",NEXT_PUBLIC_WOO_TEST_ORIGIN:"",NEXT_PUBLIC_WOO_TEST_MAP:"",NEXT_PUBLIC_CONTACT_FORM_ENDPOINT:""};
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
else console.log("LOCAL SAMPLE ARTIFACT: do not upload or publish.");
