import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { catalogueDigest, requireCatalogueApproval } from "../ops/catalogue.mjs";

const approvals = {
  NEXT_PUBLIC_SITE_URL: "https://lovybee.com", LB_RELEASE_APPROVED: "yes",
  LB_DOMAIN_VALIDATED: "yes", LB_INDEX_APPROVED: "yes",
};

test("catalogue indexing is specific to the reviewed domain, inputs and offline snapshot", () => {
  requireCatalogueApproval(approvals, catalogueDigest);
  for (const key of Object.keys(approvals))
    assert.throws(() => requireCatalogueApproval({...approvals, [key]: ""}, catalogueDigest));
  for (const key of ["NEXT_PUBLIC_WOO_CATALOG_MODE", "NEXT_PUBLIC_WOO_CATALOG_ORIGIN",
    "NEXT_PUBLIC_WOO_MODE", "LB_PRODUCTION_CONTACT", "LB_HANDOFF_APPROVED", "LB_VALIDATED_SNAPSHOT"])
    assert.throws(() => requireCatalogueApproval({...approvals, [key]: "yes"}, catalogueDigest));
  assert.throws(() => requireCatalogueApproval(approvals, "0".repeat(64)));
});

test("helper and archive checks accept both offline modes and reject mixed or stale builds", t => {
  mkdirSync(".test-dist", {recursive: true});
  const cwd = mkdtempSync(resolve(".test-dist/release-"));
  t.after(() => rmSync(cwd, {force: true, recursive: true}));
  mkdirSync(cwd + "/.next");
  const write = (file, data) => writeFileSync(cwd + "/.next/" + file, data);
  const commit = "a".repeat(40);
  const bash = process.platform === "win32" ? "C:/Program Files/Git/bin/bash.exe" : "bash";
  write("BUILD_ID", "approved");
  function verify(mode, overrides, flags, valid) {
    const indexing = mode === "catalogue";
    write("lovybee-release.json", JSON.stringify({ mode, commit, indexing, handoff: false,
      buildId: "approved", digest: catalogueDigest, ...overrides }));
    write("required-server-files.json", JSON.stringify({config: {env: {
      LOVYBEE_HANDOFF: "0", LOVYBEE_INDEXING: indexing ? "1" : "0",
      LOVYBEE_DISCOVERY: "", LOVYBEE_CONTACT: "", ...flags,
    }}}));
    for (const [binary, ...args] of [
      [bash, "../../ops/lovybee-update.sh", "verify", commit],
      [process.execPath, "../../ops/verify-release.mjs", commit, mode],
    ]) {
      const result = spawnSync(binary, args, {cwd, encoding:"utf8"});
      assert.ifError(result.error);
      assert.equal(result.status === 0, valid, binary + " " + result.stderr);
      if (valid && binary === bash) assert.equal(result.stdout.trim(), mode);
    }
  }
  for (const mode of ["catalogue", "release"]) verify(mode, {}, {}, true);
  for (const bad of [{handoff:true}, {commit:"b".repeat(40)}, {buildId:"old"}, {indexing:false}, {mode:"staging"}])
    verify("catalogue", bad, {}, false);
  verify("release", {indexing:true}, {}, false);
  verify("catalogue", {}, {LOVYBEE_HANDOFF:"1"}, false);
  verify("catalogue", {}, {LOVYBEE_DISCOVERY:"[]"}, false);
});
