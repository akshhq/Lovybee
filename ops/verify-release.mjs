// Run from an unpacked release. No external requests, redirects or merchant input.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { catalogueDigest } from "./catalogue.mjs";

const read = file => readFileSync(".next/" + file, "utf8").trim();
const [commit, expectedMode, port] = process.argv.slice(2);
const meta = JSON.parse(read("lovybee-release.json"));
const { env } = JSON.parse(read("required-server-files.json")).config;
assert.match(commit, /^[a-f0-9]{40}$/);
assert.equal(meta.commit, commit);
assert.ok(meta.buildId && meta.buildId === read("BUILD_ID"));
assert.ok(["release", "catalogue", "production"].includes(meta.mode));
if (expectedMode) assert.equal(meta.mode, expectedMode);
assert.equal(env.LOVYBEE_INDEXING, meta.indexing === true ? "1" : "0");
assert.equal(env.LOVYBEE_HANDOFF, meta.handoff === true ? "1" : "0");
if (meta.mode !== "production") {
  assert.equal(meta.handoff, false);
  assert.equal(meta.indexing, meta.mode === "catalogue");
  assert.equal(env.LOVYBEE_DISCOVERY, "");
  assert.equal(env.LOVYBEE_CONTACT, "");
  if (meta.indexing) assert.equal(meta.digest, catalogueDigest);
}

if (port) {
  assert.match(port, /^[1-9]\d{3,4}$/);
  const get = async path => {
    const response = await fetch("http://127.0.0.1:" + port + path, {
      redirect: "error", signal: AbortSignal.timeout(8000),
    });
    assert.equal(response.status, 200, path);
    return { tag: response.headers.get("x-robots-tag") || "", body: await response.text() };
  };
  const home = await get("/");
  const robots = (await get("/robots.txt")).body;
  const sitemap = (await get("/sitemap.xml")).body;
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.equal(/noindex/i.test(home.tag), !meta.indexing);
  assert.equal(/<meta name="robots" content="noindex/i.test(home.body), !meta.indexing);
  for (const path of ["/cart/", "/checkout/", "/account/", "/wishlist/", "/terms/", "/shop/?q=lamp"])
    assert.match((await get(path)).tag, /noindex/i, path);
  if (meta.indexing) {
    assert.match(home.body, /<meta name="robots" content="index, follow"/);
    assert.match(robots, /^Allow: \/\s*$/m);
    assert.doesNotMatch(robots, /^Disallow: \/\s*$/m);
    assert.ok(robots.includes("Sitemap: https://lovybee.com/sitemap.xml"));
    assert.ok(urls.includes("https://lovybee.com/"));
    if (meta.mode === "catalogue") {
      assert.equal(urls.length, 33);
      assert.equal(urls.filter(url => url.startsWith("https://lovybee.com/products/")).length, 19);
      assert.equal(urls.filter(url => url.startsWith("https://lovybee.com/category/")).length, 6);
    }
  } else {
    assert.match(robots, /^Disallow: \/\s*$/m);
    assert.doesNotMatch(robots, /Sitemap:/i);
    assert.equal(urls.length, 0);
  }
  console.log(meta.mode, urls.length, "sitemap URLs verified on loopback");
}
