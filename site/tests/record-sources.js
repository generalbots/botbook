import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { keywordDirectory } from "../src/lib/basic-keywords.js";

const root = process.env.GENERALBOTS_ROOT;
if (!root) throw new Error("Set GENERALBOTS_ROOT to the General Bots checkout");
const revision = readFileSync("../product-revision", "utf8").trim();
const { books } = JSON.parse(readFileSync("src/data/nav.json", "utf8"));
const basic = keywordDirectory(books.legacy.parts.flatMap(part => part.pages));
const paths = [...basic.byName].flatMap(([name, page]) =>
  page.entries.find(entry => entry.name === name).forms.map(form => form.source));
const files = {};
for (const path of [...new Set(paths)].sort()) {
  if (!/^botserver\/[\w/-]+\.rs$/.test(path)) throw new Error(path);
  files[path] = execFileSync("git", ["-C", root, "rev-parse", "--verify", revision + ":" + path],
    { encoding: "utf8" }).trim();
}
writeFileSync("tests/basic-sources.json", JSON.stringify({ revision, files }, null, 2) + "\n");
