// Compare the published config table to the one-shot importer's actual mappings.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.env.GENERALBOTS_ROOT;
assert.ok(root, "Set GENERALBOTS_ROOT to the product checkout");
const mapping = readFileSync(join(root,
  "botserver/crates/botdrive/src/drive_monitor/types/config_import/mapping_rows.rs"), "utf8");
const owners = new Set(Array.from(mapping.matchAll(/\b(?:set|cred|conn|file|record|stack)\(\s*"([^"]+)"/g), m => m[1]));
assert.ok(owners.size > 80, "Missing importer mappings");
const blocks = [];
for (const file of readdirSync("../src", { recursive: true })) {
  if (!file.endsWith(".md")) continue;
  const source = readFileSync(join("../src", file), "utf8");
  blocks.push(...source.matchAll(/<!-- config-keys:begin -->([\s\S]*?)<!-- config-keys:end -->/g));
}
assert.equal(blocks.length, 1, "Expected one config key table");
const keys = Array.from(blocks[0][1].matchAll(/^\|\s*`([^`]+)`\s*\|/gm), m => m[1]);
assert.deepEqual(new Set(keys), owners);
console.log("Verified", owners.size, "config keys against the importer");
