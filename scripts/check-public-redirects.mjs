// Read-only, owner-invoked edge check. Never run as part of a local build.
import assert from "node:assert/strict";
const path="/shop/?q=lamp&sort=name-asc";
const canonical="https://lovybee.com"+path;
for (const origin of ["http://lovybee.com","http://www.lovybee.com","https://www.lovybee.com","https://lovybee.com"]) {
  try {
    const response=await fetch(origin+path,{credentials:"omit",redirect:"manual",signal:AbortSignal.timeout(12000)});
    await response.body?.cancel();
    if(origin+path===canonical) assert.equal(response.status,200);
    else {
      assert.ok([301,308].includes(response.status));
      assert.equal(response.headers.get("location"),canonical);
    }
    console.log("PASS",origin,response.status);
  } catch (error) {
    process.exitCode=1;
    console.error("FAIL",origin,error.message);
  }
}
