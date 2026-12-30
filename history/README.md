# Historical roadmap 2018-2026 (commit-audited archive)

This directory holds the retired **General Bots Roadmap 2018-2026 — historical plan** after an audit against the actual commit history of [`generalbots/generalbots`](https://github.com/generalbots/generalbots). It is an archive, not a published BotBook page and not a status source.

- `roadmap-2018-2026.html` — standalone historical artifact. Preserves the original plan buckets and shows, per item, the commit evidence or an explicit “no commit found” verdict.
- Source artifact audited: `botbook/src/assets/roadmap.html` at `9c40225e34` (2026-09-13), retired in `0161fcc673` (2026-12-26).
- Product pin recorded by this BotBook checkout: `d57792e7ba1bd43b23b1d22b9e96119a26c57a9c`.

## Audit snapshot

| Field | Value |
|---|---|
| Audited | 2026-12-30 |
| `generalbots/generalbots` HEAD | `f8c019a56b5811def077dbeaf09d8d6c5f918c1d` |
| Commits reachable from main | 14,867 |
| First commit | `ce73db22f` — 2018-04-21, Initial import |
| Plan items audited | 84 (79 from `roadmap-complete.md` + 5 entries shown in the interactive snapshot) |
| Shipped with commit evidence | 72 |
| Partial / qualified | 8 |
| Unverified — no commit found | 4 |

## Corrections worth knowing

- **The Rust/v6 migration is October 2025 (`7eba79ac8`), not 2024.** Node.js/TypeScript ran from 2018-04-21 to 2025-10-06.
- **Initial Rust stack was Actix-Web + SQLx.** Diesel arrived 2025-11-01 (`85b980672`) and `diesel_migrations` on 2025-11-12 (`39464a285`); Axum replaced Actix on 2025-11-20 (`a1fdd8d4c`). Vault landed Dec 2025 (`efa1e169c`, `4db9da649`).
- **BERT is not in the history.** Intent dispatch in 2018 used LUIS (`66093890c`). There is no BERT source path or commit.
- **Several “2026” items are older:** MS Teams (2020), WhatsApp (2018), SET SCHEDULE (2021), GPT integration (2022), QR CODE (2023), STT/TTS (2018), Instagram posting (2025), SMS (2018), ERPs (2026-01), compliance (2025-11), designer (2025-12).
- **Several “2025” items landed later:** Telegram (Sep–Dec 2026), Google Drive/OneDrive backends (2026-10-03), Discord publishing (2026-12-26), Research made real (2026-08-02), mobile thin clients (2026-11-21).
- **Unverified:** LANDPAGE generator, Google Workspace spreadsheets, Office Online spreadsheets, Whiteboard Collaboration. Google Meet, Zoom, Slack, Outlook Calendar and SAML are marked partial with the specific evidence that exists.

## How to re-check

```bash
git clone --filter=blob:none --bare https://github.com/generalbots/generalbots.git
cd generalbots.git
git log --reverse --format='%ad %h %s' --date=short -- <path>
git log --reverse --format='%ad %h %s' --date=short -i --grep='<term>'
git show -s --format='%h %ad %s' --date=short <sha>
```

Short SHAs in the artifact link to `https://github.com/generalbots/generalbots/commit/<sha>`.
