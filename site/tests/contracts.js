// Documentation assertions formerly embedded in product regression tests.
// Keep the product's behavior tests in General Bots and its documentation here.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

for (const name of ["astro.config", "src/content.config", "src/lib/books", "src/lib/nav"]) {
  assert.ok(existsSync(name + ".js"), name);
  for (const suffix of [".ts", ".mjs", ".cjs"]) assert.ok(!existsSync(name + suffix), name);
}
assert.match(readFileSync("astro.config.js", "utf8"), /defineConfig/);
assert.match(readFileSync("src/content.config.js", "utf8"), /defineCollection/);
assert.ok(readFileSync("src/lib/books.js", "utf8").includes('@typedef {"lite" | "standard" | "ops" | "dev"} BookId'));

const read = path => readFileSync("../src/" + path + ".md", "utf8");
function contains(path, terms, text = read(path)) {
  for (const term of terms) assert.ok(text.includes(term), path + " must document " + term);
}

const apps = "07-user-interface/apps/";
const api = "08-rest-api-tools/";
const config = "10-configuration-deployment/";
contains(config + "config-csv", ["security policy"]);
contains("02-architecture-packages/gbot", ["security policy"]);
contains(config + "cloud-multi-seller-scope", ["multi_seller_enabled", "feature-switch",
  "review-queue", "legal_issuer_org_id", "Historic invoices retain the legal issuer", "44 px", "ten locale catalogs"]);
contains(api + "docs-api", ["expected_version", "409"]);
contains(apps + "kyc", ["guided review", "restricted evidence"], read(apps + "kyc").toLowerCase());
contains(apps + "notes", ["Arrange", "Undo", "Ctrl/Cmd+Z"]);
assert.match(read(apps + "notes"), /snaps to a 20 px grid/i);
contains(apps + "project", ["format=capabilities", "format=mpp-preflight", "mpp-legacy-xml",
  "Windows", "Linux", "macOS", "save a copy", "round trip"]);
contains("14-office/current-limitations", ["unsupported_format", "Windows, Linux and macOS"]);
contains(apps + "banking", ["Production permissions are pending provider confirmation",
  "A sandbox fixture does not establish bank coverage"]);
contains(apps + "designer", ["so it is not a persistent cross-request or agent-batch undo.",
  "One command undoes the last agent batch"]);
contains("09-security/README", ["revoke and ownership transfer are owner-only",
  "Share, revoke, transfer, comment and version events are appended"]);
contains(apps + "office-fidelity", ["| Cross-browser smoke matrix (Chrome, Firefox, Edge, Safari) for open/edit/save/export | Not implemented",
  "**That lab does not exist yet.**"]);
contains(api + "document-processing", [
  "| WOPI / Office for the web / Office Online | Not implemented |",
  "No `wopi` reference in `botserver/src`",
  "| Google Workspace import/export connector | Not implemented |",
  "| Font substitution, metric fallback, font embedding | Not implemented |",
  "| Embedded objects / OLE round-trip | Not implemented |",
  "| PDF form fill and save | Not implemented |",
  "| ODF exports: ODT, ODS, ODP | Implemented as hand-built ODF 1.2 packages |",
]);
contains(apps + "vibe", ["`POST /api/vibe/mcp`", "`2025-06-18`,", "`2025-03-26` and `2024-11-05`",
  "`notifications/cancelled` are accepted without a JSON-RPC reply"]);
function assistant(path, heading, terms, retired) {
  const section = read(api + path).split("\n## ").find(body => body.startsWith(heading));
  assert.ok(section && section.length > 600, path + " missing AI section");
  contains(path, ["{response, action?, data?}", "503", "ai_unavailable", "not_configured", ...terms], section);
  for (const term of retired) assert.ok(!section.includes(term), path + " obsolete field " + term);
}
assistant("slides-api", "AI assistant", ["POST /api/slides/ai", "SlidesAiRequest", "LLM_URL",
  "LLM_KEY", "LLM_MODEL", "slide_index", "presentation_id", "slides.slide.add"],
  ["slide_count", "generation_time_ms", "style", "thumbnail_url"]);
assistant("sheets-api", "AI", ["POST /api/sheet/ai", "SheetAiRequest", "BOT_AI_PROMPT_URL",
  "BOT_AI_PROMPT_MODEL", "command", "selection", "active_cell", "sheet_id", "sheet.formula.set"],
  ["sheet_tab", "generated_at", "operation", "formulas_generated"]);

contains("12-ecosystem-reference/security-auditing", ["signed-releases-provenance.md", "release_evidence"]);
contains("09-security/signed-releases-provenance", [
  "MANIFEST.json", "TESTED.json", "SHA256SUMS", "sbom.cyclonedx.json", "provenance.json",
  "sbom-source.cdx.json", "provenance.slsa.json", "SHA256SUMS-mobile", "Complete",
  "Checksums only", "Partial", "Failed", "Rollback", "Mobile absent by policy",
  "Expected mobile missing", "release_evidence --fixtures-dir", "security/assurance/release-evidence.fixture-output.txt",
  "Link availability checks and cosign signature verification stay",
  ...["example", "checksums-only", "partial-pending-sibling", "unsigned-native", "mobile-absent-by-policy",
    "mobile-expected-missing", "failed-signature", "rollback-earlier"].map(id => "release-evidence." + id + ".json"),
]);
console.log("Documentation contracts verified");
