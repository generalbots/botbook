# General Bots documentation

Use the [reference index](https://docs.generalbots.org/reference/index.html) to find API routes, BASIC keywords, database tables, connectors and configuration keys.

| Guide | Tasks |
|---|---|
| [Standard](https://docs.generalbots.org/standard/en/) | Working in suite apps |
| [Ops](https://docs.generalbots.org/ops/en/) | Installing, running and recovering a server |
| [Dev](https://docs.generalbots.org/dev/en/) | Building integrations and extending the platform |
| [Lite](https://docs.generalbots.org/lite/en/) | Chat and local files |

## Where to make a change

- Put the steps for a task in its guide under `editions/`. Keep each edited English body in `content.en.p*.json` synchronized with its entry in `toc.json`.
- Put technical details in one named Markdown file under `src/`. Register it under a subject in [SUMMARY.md](src/SUMMARY.md) and assign an owner in [absorbed.json](editions/absorbed.json). Use [guide-links.js](site/src/lib/guide-links.js) to link additional guides to that reference.
- Link to the generated catalogs for [routes](src/08-rest-api-tools/generated/README.md), [BASIC](src/04-basic-scripting/generated/index.md), [connectors](src/06-channels/connectors/index.md) and [database tables](src/12-ecosystem-reference/schema/index.md). Change the source that feeds a catalog before regenerating it.
- Keep project plans, test receipts and release checklists out of the public directory. See the [site notes](site/README.md) for legacy URLs and search.

## Build and test

Clone this repository on its own. Use Node.js 24, stable Rust and mdBook 0.5.4.

```sh
cargo test --locked --manifest-path tools/Cargo.toml
mdbook build
cd site
npm ci
npm run build
npm run verify
npm run preview
```

Astro builds the public site in `site/dist/`. The offline mdBook goes into `book/`.

The product source lives in [generalbots/generalbots](https://github.com/generalbots/generalbots). The [product revision](product-revision) pins the source used by CI. Local builds check BASIC registrations against [the source inventory](site/tests/basic-sources.json). To verify file contents too, set `GENERALBOTS_ROOT` to the absolute path of a checkout at that revision. When updating the revision, regenerate the catalogs, run `npm run content` and `node tests/record-sources.js` from `site/`, then build and verify again.

The [initial import](https://github.com/generalbots/botbook/commit/dd5b80067e7ccd3a9eb5a7260366c819fca4a812) matches [the original directory](https://github.com/generalbots/generalbots/tree/d57792e7ba1bd43b23b1d22b9e96119a26c57a9c/botbook). Earlier history remains in General Bots.

## Writing guidelines

Use the spelling in the registered keyword signature. For accepted aliases, link to the [registration table](src/04-basic-scripting/generated/index.md).

### Official Icons - MANDATORY

**NEVER generate icons with LLM. Use official SVG icons from `botui/ui/suite/assets/icons/`**

#### Usage in Documentation
```markdown
<!-- Reference icons in docs -->
![Chat](../botui/ui/suite/assets/icons/gb-chat.svg)

<!-- With HTML for sizing -->
<img src="../botui/ui/suite/assets/icons/gb-analytics.svg" alt="Analytics" width="24">
```

#### Required Icons
```
botui/ui/suite/assets/icons/
├── gb-logo.svg        # Main GB logo
├── gb-bot.svg         # Bot/assistant
├── gb-analytics.svg   # Analytics
├── gb-calendar.svg    # Calendar
├── gb-chat.svg        # Chat
├── gb-drive.svg       # File storage
├── gb-mail.svg        # Email
├── gb-meet.svg        # Video meetings
├── gb-tasks.svg       # Task management
└── ...
```

All icons use `stroke="currentColor"` for CSS theming.

---

### NO ASCII Diagrams - MANDATORY

**NEVER use ASCII art diagrams. ALL diagrams must be SVG.**

#### Prohibited ASCII Patterns
```
┌─────────┐    ╔═══════╗    +-------+
│  Box    │    ║ Box   ║    | Box   |
└─────────┘    ╚═══════╝    +-------+
```

#### What to Use Instead

| Instead of... | Use... |
|---------------|--------|
| ASCII box diagrams | SVG diagrams in `assets/` |
| ASCII flow charts | SVG with arrows and boxes |
| ASCII directory trees | Markdown tables |

---

### SVG Diagram Guidelines

All SVGs must support light/dark modes:

```xml
<style>
  .title-text { fill: #1E1B4B; }
  .main-text { fill: #334155; }
  
  @media (prefers-color-scheme: dark) {
    .title-text { fill: #F1F5F9; }
    .main-text { fill: #E2E8F0; }
  }
</style>
```

---

### Conversation Examples

Use WhatsApp-style HTML format for bot interactions:

```html
<div class="wa-chat">
  <div class="wa-message bot">
    <div class="wa-bubble">
      <p>Hello! How can I help?</p>
      <div class="wa-time">10:30</div>
    </div>
  </div>
  <div class="wa-message user">
    <div class="wa-bubble">
      <p>I want to enroll</p>
      <div class="wa-time">10:31</div>
    </div>
  </div>
</div>
```

---

## Sources

| Topic | Source |
|---|---|
| BASIC registrations | `botserver/crates/botbasic_*/src/keywords/` and `botserver/src/basic/keywords/` |
| HTTP routes | `botserver/src/main_module/routes/` and the routers in `botserver/crates/` |
| Database definitions | `botschema/src/` and `botserver/migrations/` |
| Apps and support | `botserver/src/apps/registry/` and `botserver/.product.matrix` |
| Build features | `botserver/Cargo.toml` |

See [AGENTS.md](AGENTS.md) for review guidance and [LICENSE](LICENSE) for licensing terms.

## CI and publishing

The [BotBook workflow](.github/workflows/ci.yml) tests the standalone site,
scans both lockfiles and verifies the catalogs, version rules, coverage page,
translations, redirects and search indexes. The product checkout used for the
generators is temporary. No submodule or sibling checkout is needed to build the site.

Publishing is opt-in on `main`. A repository administrator must grant the new
workflow access to `DOCS_DEPLOY_HOST`, `DOCS_DEPLOY_USER` and
`DOCS_DEPLOY_PASSWORD` through GitHub Actions and set the repository variable
`BOTBOOK_PUBLISH` to `true`. A push or a manual run can then publish the
verified artifacts and validate the public reference. Pull requests never publish.
