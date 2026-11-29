# Karume

[Karume](https://github.com/hdae/karume) by hdae, MIT licensed (see `LICENSE`): a WebGPU inference
runtime. `karume.js` is `@karume/models@0.24.0` from JSR (its `wan` entry: `Ti2vPipeline`,
`frameToRgba`, plus `localDirectory` from `@karume/hub`, with `@karume/runtime`, `@karume/hub`, `@karume/convert`, `@karume/safetensors` and
`@hdae/fetch-cache` 0.24.0), bundled with esbuild 0.28.2:

    npx jsr add @karume/models@0.24.0
    printf "export {Ti2vPipeline, frameToRgba} from '@karume/models/wan'\nexport {localDirectory} from '@jsr/karume__hub'\n" > entry.js
    esbuild entry.js --bundle --format=esm --platform=browser --target=es2022 --minify --legal-comments=eof --outfile=karume.js

Webia uses it only for video (Wan2.2 TI2V 5B, `hdae/karume-wan2.2`).
