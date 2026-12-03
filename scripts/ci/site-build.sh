#!/usr/bin/env bash
# Build VitePress site.
set -euo pipefail

build() {
  # Validate the tracked graph inputs (a merged edges.tsv included) without writing
  # anything; the site's graph JSON is generated from the same inputs during the build.
  node docs/.og/cli.mjs check --dir "$(pwd)" |
    node -e 'let s="";process.stdin.on("data",(c)=>(s+=c)).on("end",()=>{const r=JSON.parse(s);if(r.counts.edgeErrors){console.error(JSON.stringify(r.edgeErrors,null,2));process.exit(1)}})'
  node scripts/ci/check-tier-sync.mjs
  (cd apps/web-docs && ../../node_modules/.bin/vitepress build)
}

build
