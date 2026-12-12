# Contributing

Bug reports and pull requests are welcome. For a large change, open an issue first so we can agree on the approach.

## Setup

You need Go 1.24 or newer and Node 24 or newer. The website has no build step.

```sh
go test ./...
node --test tests/unit/*.test.mjs
sh scripts/build.sh          # webia-serve for every platform, into bin/
./start.command              # or start.sh / start.bat
```

## Browser tests

The browser tests download real models from Hugging Face (100 MB to 13 GB each) into `models/`.

```sh
cd tests/e2e && npm ci
npx playwright install chromium firefox webkit
node workspace.mjs            # no weights needed
node folder.mjs               # save, cancellation and conflicts in a temporary directory
GGUF=/path/to/model.gguf BROWSER=chromium node laptop.mjs
OUT=/tmp/webia-e2e WAV=/path/to/speech.wav node voice.mjs
OUT=/tmp/webia-e2e STEP=chat node smoke.mjs                       # home page, SmolLM2 download, one chat
OUT=/tmp/webia-e2e ONLY=vision,hear,speak node kinds.mjs
OUT=/tmp/webia-e2e ONLY=image,music node kinds.mjs
OUT=/tmp/webia-e2e ONLY=video URL='http://localhost:7377/?videoSteps=2' node kinds.mjs
```

Use a disposable library for `SAVE=1 node laptop.mjs` with `GGUF` set. This creates a new drive model. `voice.mjs` uses installed chat, transcription and speech models and a simulated microphone. `kinds.mjs` expects a picture and a spoken WAV in `$OUT/media` (`red-circle.png`, `speech.wav`).

## Rules

- The AI runs in the browser. `webia-serve` only serves and moves files; don't give it model code.
- Model output is shown as text, never as HTML.
- Don't copy code from projects without a licence, or from copyleft projects. See `NOTICE.md`.
- Keep dependencies few, vendor them in `webia/vendor/` with their licence, and add each to `NOTICE.md`.
- Ready-to-download models are pinned to a commit with sizes and SHA-256s by `node scripts/catalog.mjs`.
