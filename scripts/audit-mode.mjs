import { readFileSync } from "node:fs";

// A standalone recheck must use the configuration compiled into this build.
const { config } = JSON.parse(readFileSync(".next/required-server-files.json", "utf8"));
export const indexing = config.env.LOVYBEE_INDEXING === "1";
export const handoff = config.env.LOVYBEE_HANDOFF === "1";
export const snapshot = config.env.LOVYBEE_DISCOVERY;
