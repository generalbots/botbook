# Maintaining BotBook

BotBook has its own repository. For product paths in these instructions, use
the [General Bots source](https://github.com/generalbots/generalbots) at the
commit in `product-revision`. Site and book paths are relative to this repository.

The rule that governs everything below: **a claim that cannot be verified
against the code is deleted, not softened.**

## The one mechanism to understand first

mdBook renders **only the pages listed in `src/SUMMARY.md`**. A markdown file
that exists in the repository but is absent from the table of contents is never
converted to HTML, so:

- it does not appear in the sidebar, and
- every link pointing at it returns the 404 fallback for real readers.

Checking links against the filesystem therefore proves nothing. A previous
review pass reported "0 dead links" while 497 links pointed at 209 pages that
mdBook never published. Always check against `SUMMARY.md`:

```bash
mdbook build
(cd site && npm ci && npm run build && npm run verify)
```

## Workflow

1. **Open a tracking issue** with the scope and the numbers you measured, so a
   long review stays reviewable. Close it only with evidence.
2. **Locate the authority** for each claim (table below). Read the file.
3. **Write from the source**, not from the existing page. Existing prose is the
   thing under review.
4. **Run the guards** (all of them, from the repository root).
5. **Build and inspect** the rendered page, not just the markdown.
6. **Commit per issue** with the measured numbers in the message.

## Where the truth lives

| Claim | Authority |
|---|---|
| Which apps exist, their titles/categories | `botserver/src/apps/registry/` (`entries.rs`, `entries_extra.rs`, `mod.rs::all_apps`) |
| What an app's UI actually offers | `botui/ui/suite/<app>/` — the `.html` plus `modules/*.js` |
| Dependency versions (Postgres, Valkey, Vault, …) | `botserver/3rdparty.toml` |
| Product version | `Cargo.toml` at the repository root |
| Available BASIC keywords | `botserver/crates/botbasic_*/src/keywords/` plus local keywords in `botserver/src/basic/keywords/` |
| Integration providers, auth and actions | `botserver/src/apps/integration_catalog/` (seeds) and `botserver/crates/botintegrations/src/providers/` (adapters) |
| Curated skills | `botskills/<category>/<skill>/SKILL.md` |
| Retrieval behaviour and configuration keys | `botserver/src/core/bot/kb_context/` |
| Crate layout and responsibilities | `botserver/crates/*/` |
| Live hostnames and routing | Caddy config on the `proxy` container |

If a page quotes a port, a flag name, a model name or a default value and you
cannot reproduce it from one of these, treat the sentence as wrong.

## Investigation techniques that actually resolve pages

- **Read the app's own strings.** Grep the app's HTML/JS for button labels,
  empty-state copy and menu names. That vocabulary is the real UI; do not invent
  menus that match the general idea of the app.
- **Look for consumers before documenting a capability.** A hybrid-search
  engine, a tuner or a config key with no callers outside its own crate is dead
  code. Documenting it as a feature sends users to settings that do nothing —
  say it is unused instead.
- **Confirm a feature gate gates something.** A flag read into a variable that
  nothing branches on is not a gate.
- **Prefer the manifest to prose** for anything versioned; `botbook-tools botbook_guards`
  fails a product-version claim that disagrees with `Cargo.toml`.
- **Check artwork the way you check prose.** Screen mockups carry dates and
  version badges that go stale: verify a calendar grid has the right number of
  days and that its weekdays line up, and verify version labels against the
  manifest.
- **Cut unsupported specificity.** Model names, chunk sizes, top-k values,
  thresholds and "the system uses X internally" are the most commonly fabricated
  sentences in this book. If the number is not in the code, the sentence goes.
- **Fabricated keywords and endpoints.** Search for the keyword or route before
  documenting it (`ADD_SELECTION` was documented for months and exists nowhere).

## Conventions

**Maturity marker in every app page title.** The title carries the status, so a
reader knows before opening the page:

| Marker | Meaning | Examples |
|---|---|---|
| `🟢 GA` | shipped and supported | Chat, Drive, Vibe |
| `🟡 PREVIEW (advanced)` | usable, still changing | Mail, Sheet |
| `🟡 PREVIEW — IN TEST` | under active development | Docs, Slides |
| `🟡 PREVIEW` | everything else in the catalog | most apps |

**Screens.** One SVG per app in `src/assets/suite/`, referenced relatively with
descriptive alt text on its own line. Do not leave an asset orphaned: an SVG
that no page references is invisible to readers.

**Links.** Relative, to a unique real path. Never point at `README.md` directly
— the book cover is not published; link to `./introduction.md` or the chapter
overview instead.

**No ASCII mockups where an SVG exists.** Prefer `src/assets/suite/*.svg`.

**Style.** Formal language, no slang. Name the mechanism and the trade-off.
Where a capability is not implemented, say so in a short table rather than
leaving the reader to discover it.

## Guards

The [workflow](.github/workflows/ci.yml) stages this tree under a temporary
checkout of the pinned product. Run `bash botbook/scripts/check-product.sh` in
that layout to check the product identity, SUMMARY, links, ports, versions,
redirects, catalogs, BASIC handlers, coverage and translation indexes.
The allowlist in `guards-allowlist.txt` may only shrink.
Use `cargo test --locked --manifest-path tools/Cargo.toml` for the site tools.

**Generated pages carry their own table of contents.** The four reference
generators call `insert_toc` (`content-tools`), which writes a
`## Table of Contents` block after the intro of any page over 2,000 words that
has at least three `##`/`###` headings, with the anchor ids mdBook renders. A
pure table page (no sections) gets no TOC, because there is nothing to list;
that is the only accepted exception to the "no long page without a TOC" rule.
Never add or edit that block by hand — the next `gen_*` run replaces the page.

Still missing from #2082 and therefore **not** documented as available:
`docs_component_versions.py` (component versions against `3rdparty.toml`),
`docs_summary_sync.py` (auto-registering orphan pages), `docs_suite_apps_status.py`,
`docs_app_screens.py`, `docs_suite_svg_audit.py`, `docs_suite_svg_wire.py` and
`docs_code_ref_check.py`. Do not cite them as guards until they exist.


## The four editions

`editions/<id>/toc.json` is the canonical table of contents of each book
(Lite, Standard, Ops, Dev); the ten `SUMMARY.<locale>.md` files are generated
from it by `scripts/gen_botbook_edition_toc.py`, and the English page bodies in
`content.en.p*.json` are merged into the TOC by
`scripts/merge_botbook_edition_content.py`. Edit those two inputs, never the
generated files.

`editions/absorbed.json` is the redistribution ledger: every published
narrative chapter of `src/` names the edition and the page that owns it, and the
chapters that belong to the book cover alone are listed under `book_scope` with
the reason. The ledger is checked, not trusted:

```bash
botbook-tools botbook_editions_audit           # report: chapters per edition
botbook-tools botbook_editions_audit --check   # exit 1 on a violation
```

It fails on a chapter with no owner, a chapter listed under two owners (or under
an owner and the book cover), an owner that names a page the edition does not
publish, and a ledger row whose source is no longer a published narrative page.
A merged batch updates the ledger in the same commit; the 196 generated pages
(`*/generated/`, `12-ecosystem-reference/schema/`) are Reference material and do
not appear in it.

**The old URL points at the owner.** The Astro site still publishes every legacy
address, so a reader who kept a link must be told where the chapter went.
`tools/src/bin/prepare-content.rs` turns each ledger row into
`movedTo` / `movedToTitle` / `movedToBook` frontmatter, and
`botbook/site/src/pages/[...legacy].astro` renders it as a callout above the
chapter body: the owner page title, a link to `/<book>/en/<slug>.html`, and the
statement that the text below is the chapter kept at its address. The generator
never decides ownership — it only renders the ledger. `tools/src/bin/verify-site.rs`
fails the publish when a redistributed chapter renders no pointer, when the
pointer disagrees with the ledger, or when a pointer exists without a row.
Book-scope rows get no pointer: they were not redistributed.

## App screens

The SVGs in `src/assets/suite/` are generated (#3276) by
`botbook-svgs`; never edit one by hand. The generator reads the
same authorities a reviewer would check:

1. **`botserver/src/apps/registry/`** — the app list the suite renders
   (`all_apps()`); a screen for an id that is not there is a phantom.
2. **`botui/ui/suite/<app>/`** markup (the page plus its `partials/`) and
   **`botlib/locales/en/ui-*.ftl`** for every `data-i18n` label (the old
   `ui.ftl` was split by topic in #2087).
3. **`botui/ui/suite/identity/tokens.css`** — every colour, radius and font in
   the artwork is a `var(--id-*)` from the design system.

```bash
botbook-svgs --write   # regenerate all artwork
botbook-svgs --check   # stale, orphaned, invented labels, geometry
botbook-svgs --list    # asset → source provenance
```

`--check` fails on an asset that no page embeds (`ORPHAN`), an asset whose
source changed (`STALE`), a screen label that no catalog entry carries
(`INVENTED`), a shape drawn outside the viewBox (`GEOMETRY`), and a flow stage
that points at a file or route that no longer exists.

Conventions the screens must follow:

- **Row and card bodies stay neutral.** Region names, tabs, filters, columns and
  actions are real; record payloads are skeleton blocks. Never invent records.
- **`display:none` is not absent.** Suite apps ship shells hidden and reveal
  them on hydration, so those containers are the real interface.
- **Modals are not the surface.** Dialogs, masks and drawers are transient: an
  app is documented by its shell, not by a dialog.
- **A conversation surface keeps its declared thread** instead of falling back
  to recovered script markup.

After editing a screen, run the guards above and review the diff: a screen that
loses real labels has regressed, even if it still parses.

## Build and publish

Follow [the build instructions](README.md#build-and-test). Inspect the rendered
pages under `site/dist/`. Use the BotBook workflow on main for publication.
The verified Astro and mdBook artifacts are built once and deployed together.
Check the public index, all four guides and a BASIC detail page after deployment.

### Retired pages keep their URLs

Keep retired addresses in `redirects.json` and guide destinations in
`site/guide-redirects.json`. Regenerate `redirects.caddy` with
`botbook-tools gen_botbook_redirects` in the temporary product checkout.
The staged deployment script imports the snippet before Caddy reloads.

The generator fails on a target that is not in `SUMMARY.md`, on a redirect
chain, and on a source that is published again — delete the row instead of
redirecting a live page. A publish with no map at all is allowed (the stale
import is removed); a map that cannot be imported aborts the publish before the
site is swapped.

**Do not trust a 200 alone.** The site block ends with
`try_files {path} {path}/ /index.html`, so a missing page returns the home page
with status 200. Compare the `<title>` of the page you requested against the
home page, or compare checksums.

## Failure modes this review actually found

Keeping these in mind is cheaper than rediscovering them.

1. **Pages written but never published** — 209 of them, because `SUMMARY.md` was
   never extended. Old build: 441 HTML files. Current: 546.
2. **A link check that measured the filesystem** instead of the published book,
   so the breakage above looked like success.
3. **Fabricated implementation detail** — BGE embeddings, 500-token chunks, HNSW
   parameters, top-k and thresholds that appear nowhere in the code.
4. **Dead code documented as a feature** — a BM25 tuner and a query decomposer
   with no consumers.
5. **Wrong stack claims** — the roadmap said Actix-Web and SQLx; the server is
   Axum and Diesel.
6. **Stale versions in prose and in artwork** — Vault 1.15.4 vs 1.18.2, Rust
   1.78 vs 1.97, a `v6.4.0` badge against 6.3.1.
7. **Empty stubs** — files containing a single heading, referenced from a
   chapter index. Deleted.
8. **A vhost pointing at a renamed directory**, which took the whole site down
   with a Caddy 404 that a status-code-only check would have accepted.
