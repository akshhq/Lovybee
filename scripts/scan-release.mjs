import {readdirSync,readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {join} from "node:path";
const patterns = {
  intake: /offer_price_inr|minimum_price_inr|maximum_price_inr|original_backup_member|source_description|LBGNSH|LBHS1/i,
  geometry: /\.(?:glb|gltf|obj|mtl|fbx|usd[acz]?|3ds|ply|dae|f3d|cad|dwg|dxf|scad|3dm|3mf|stl|blend\d*|ste?p|sldprt|sldasm|iges|igs)\b/i,
  credential: /(?:ck|cs)_[a-f0-9]{40}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:shp(?:at|ca|pa|ss)|rzp_(?:live|test))_[a-z\d]{8,}|AKIA[A-Z0-9]{16}|gh[pousr]_[a-zA-Z0-9]{20,}|(?:admin[_-]?token|api[_-]?secret|webhook[_-]?secret|client[_-]?secret|smtp[_-]?password|ship(?:rocket|kia)[_-]?token)["'\\\s]*[:=]|Bearer [a-z0-9_.-]{16,}/i,
  customer: /[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}|(?:shippingAddress|billingAddress|customerEmail|customerPhone|orderStatusUrl)["'\\\s]*:/i,
  private: /(?:https?:\/\/(?:localhost|127\.0\.0\.1|10\.\d+\.|192\.168\.|admin\.shopify\.com|api\.razorpay\.com|apiv2\.shiprocket\.in)|[a-z]:\\+Clg\\+|file:\/\/\/(?!\$\{encodeURIComponent\()|\/\.env\b|\.git\/|sourceMappingURL=|gid:\/\/shopify\/Cart\/)/i,
  fixture: /type=bag|enquiry bag|add to enquiry|review your enquiry|staging\.example\.test|TEST-WHITE|TEST-BLUE|Sample Customer|DEMO-LB-|12 Sample Street|Sign in with demo account|checkout\.invalid|isolated-fixture|fixture-spiral|turntable-test|test-only\/|gid:\/\/shopify\/ProductVariant\/\d+|[a-z0-9-]+\.myshopify\.com/i,
};


// Only scan browser assets, HTTP responses without reading environment files.
// Do not print matched bytes, query strings or local environment values.
let count=0;
const failures=new Set();
function scan(path){
  for(const entry of readdirSync(path,{withFileTypes:true})){
    const file=join(path,entry.name);
    if(entry.isSymbolicLink()||entry.name.startsWith("."))throw Error("Unexpected hidden or linked file");
    if(entry.isDirectory()){scan(file);continue;}
    count++;
    if(!/\.(js|css|txt|xml|html|woff2?|webp|png)$/i.test(file))throw Error("Unexpected browser file type");
    if(/\.(woff2?|webp|png)$/i.test(file))continue;
    const data=readFileSync(file,"utf8");
    for(const [name,re] of Object.entries(patterns)){
      if(name==="fixture"&&process.env.NEXT_PUBLIC_WOO_CATALOG_MODE?.startsWith("staging-"))continue;
      // Exactly these public business mailboxes are permitted; customer addresses remain forbidden.
      const candidate = name==="customer" ? data.replace(/(?<![a-z0-9._+@-])(?:support|orders|hello)@lovybee\.com(?![a-z0-9_+@-]|\.[a-z0-9._+-])/gi,"") : data;
      if(re.test(candidate))failures.add(name+" in "+entry.name);
    }
  }
}
// Check Git candidates without reading private, ignored working files.
const tracked=execFileSync("git",["ls-files","--cached","--others","--exclude-standard","-z"],{encoding:"utf8"}).split("\0");
for(const path of tracked){
  if(!path||path==="scripts/scan-release.mjs")continue;
  if(/(^|\/)\.env(?!\.example$)|\.(pem|pfx|p12|key|sql|3mf|stl|glb|gltf)$/i.test(path))throw Error("Private file in Git candidates");
  if(/\.(m?js|cjs|tsx?|ts|json|php|yml|sh|md|py|css)$/i.test(path)){
    let data;
    try{data=readFileSync(path,"utf8");}catch(error){if(error.code==="ENOENT")continue;throw error;}
    if(patterns.credential.test(data))failures.add("credential pattern in "+path);
  }
}
for(const path of ["public",".next/static",".next/lovybee-http"])scan(path);
// Runtime configuration and application chunks are included in the server artifact.
function inspectServer(path){
  for(const item of readdirSync(path,{withFileTypes:true})){
    const file=join(path,item.name);
    if(item.isSymbolicLink())throw Error("Symlink in server build");
    if(item.isDirectory())inspectServer(file);
    else if(/\.(?:js|json|html|rsc|body)$/.test(file) && patterns.credential.test(readFileSync(file,"utf8")))
      failures.add("Credential pattern in compiled server file "+item.name);
  }
}
inspectServer(".next/server");
if(patterns.credential.test(readFileSync(".next/required-server-files.json","utf8")))
  failures.add("Credential pattern in server configuration");
if(failures.size)throw Error([...failures].slice(0,6).join(", "));
console.log("Checked",count,"browser files and responses.");
