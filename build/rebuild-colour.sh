#!/bin/sh
set -eu
cd "$(dirname "$0")"
npm install --no-save lcms-wasm@1.0.5 esbuild@0.28.2
node_modules/.bin/esbuild colour-engine-entry.js --bundle --target=es2020 --minify --platform=browser --loader:.wasm=binary --outfile=colour-engine.tmp.js --define:import.meta.url=location.href --external:fs --external:path --external:module
cat colour-engine-license.txt colour-engine.tmp.js > ../js/colour-engine.js
rm colour-engine.tmp.js
