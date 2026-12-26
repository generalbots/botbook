#!/usr/bin/env bash
# Run in a disposable General Bots checkout with this repository at botbook/.
set -euo pipefail
cd "$(dirname "$0")/../.."
test "$(git rev-parse HEAD)" = "$(cat botbook/product-revision)"
botcheck() {
  local features=$1 bin=$2
  shift 2
  cargo run --quiet --locked --manifest-path scripts/botcheck/Cargo.toml \
    --no-default-features --features "$features" --bin "$bin" -- "$@"
}
botcheck tools check-botbook-identity --self-test
botcheck tools check-botbook-identity
botcheck tools botbook-tools botbook_guards --self-test
botcheck tools botbook-tools botbook_guards --check
botcheck tools botbook-tools gen_botbook_redirects --check
botcheck tools botbook-tools gen_botbook_edition_toc --check
botcheck tools botbook-tools gen_screen_atlas_i18n --check
botcheck tools check-basic-surface
botcheck tools suite-tools publication_rules
botcheck tools quality-tools unit_coverage_report --check
for generator in gen_api_reference gen_api_ws gen_basic_reference gen_catalogs \
                 gen_connector_catalog gen_schema_reference gen_skills_catalog; do
  botcheck tools,audit content-tools "$generator" --check
done
