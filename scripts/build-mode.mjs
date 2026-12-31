import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { snapshot,validate } from "./snapshot.mjs";
import { requireCatalogueApproval } from "../ops/catalogue.mjs";
const mode=process.argv[2], prod=mode==="production",stage=mode==="staging";
if(!["local","release","catalogue","staging","production"].includes(mode))throw Error("Unknown build mode");
const env={...process.env,LB_CATALOGUE_DIGEST:"",NEXT_PUBLIC_WOO_MODE:"",NEXT_PUBLIC_WOO_TEST_ORIGIN:"",NEXT_PUBLIC_WOO_TEST_MAP:"",
  NEXT_PUBLIC_BASE_PATH:"",NEXT_PUBLIC_WOO_CATALOG_MODE:"",NEXT_PUBLIC_WOO_CATALOG_ORIGIN:"",
  NEXT_PUBLIC_ALLOW_INDEXING:"0",LB_INDEX_APPROVED:"0",LB_HANDOFF_APPROVED:prod?process.env.LB_HANDOFF_APPROVED??"":"",LB_VALIDATED_CONTACT:"",LB_VALIDATED_SNAPSHOT:""};
const origin=process.env.NEXT_PUBLIC_WOO_CATALOG_ORIGIN;
const kind=process.env.NEXT_PUBLIC_WOO_CATALOG_MODE;
if(prod){
  if(origin!=="https://store.lovybee.com"||!(kind==="production-read"||kind==="production-handoff"&&env.LB_HANDOFF_APPROVED==="yes")||
    process.env.LB_RELEASE_APPROVED!=="yes"||process.env.NEXT_PUBLIC_SITE_URL!=="https://lovybee.com"||
    !process.env.LB_APPROVED_DIGEST)throw Error("Production requires a verified store, approved digest and explicit release approval.");
  if((process.env.LB_INDEX_APPROVED==="yes"||kind==="production-handoff")&&env.LB_DOMAIN_VALIDATED!=="yes")
    throw Error("Validate DNS, HTTPS and canonical ownership before indexing or checkout");
  env.LB_INDEX_APPROVED=env.NEXT_PUBLIC_ALLOW_INDEXING=process.env.LB_INDEX_APPROVED==="yes"?"1":"0";
}
if(stage&&(!["https://staging.example.test","https://staging.lovybee.com"].includes(origin)||
    !["staging-read","staging-checkout"].includes(kind)))throw Error("Set an allowlisted staging origin and mode.");
if(prod||stage){
  env.NEXT_PUBLIC_WOO_CATALOG_MODE=kind;
  env.NEXT_PUBLIC_WOO_CATALOG_ORIGIN=origin;
  const contact=prod?env.LB_PRODUCTION_CONTACT:env.LB_STAGING_CONTACT;
  if(contact&&contact!==origin+"/wp-json/lovybee/v1/contact")throw Error("Invalid contact endpoint");
  env.LB_VALIDATED_CONTACT=contact||"";
}
const remote=prod||(stage&&origin!=="https://staging.example.test");
const rows=await snapshot(remote?origin:undefined);
const digest=validate(rows);
if(mode==="catalogue"){
  requireCatalogueApproval(process.env,digest);
  env.LB_CATALOGUE_DIGEST=digest;
  env.LB_INDEX_APPROVED=env.NEXT_PUBLIC_ALLOW_INDEXING="1";
}
if(remote){
  if(digest!==env.LB_APPROVED_DIGEST)throw Error("Review the structural change with npm run snapshot -- --woo first");
  if(prod && env.LB_INDEX_APPROVED==="1" && new Set(rows.map(p=>p.category)).size!==2)
    throw Error("Review the homepage and both collection routes before indexing a partial catalogue");
  env.LB_VALIDATED_SNAPSHOT=JSON.stringify(rows);
}
const npm=process.env.npm_execpath;
if(!npm)throw Error("Invoke via npm run build:<mode>");
const run=args=>{const r=spawnSync(process.execPath,args,{env,stdio:"inherit"});if(r.status!==0)process.exit(r.status??1);};
run([npm,"run","build"]);

// Written only after the server probes, browser-asset checks and SEO audit succeed.
const buildId=readFileSync(".next/BUILD_ID","utf8").trim();
const commit=spawnSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).stdout.trim();
writeFileSync(".next/lovybee-release.json",JSON.stringify({mode,buildId,commit,digest,indexing:env.LB_INDEX_APPROVED==="1",handoff:prod&&kind==="production-handoff"}));
console.log(mode,digest);
