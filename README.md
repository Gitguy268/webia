<div align="center">

<img src="webia/img/logo.svg" alt="webia" width="240">

Run AI models in your browser, from a USB stick. No account, no install, nothing leaves your computer.

Try it online: [gitguy268.github.io/webia](https://gitguy268.github.io/webia/) · [gitguy268-webia.vercel.app](https://gitguy268-webia.vercel.app/)

[What it does](#what-it-does) · [Start](#start) · [Models](#models) · [Browsers](#browsers) · [Tested](#tested) · [How it works](#how-it-works) · [Licence](#licence)

![MIT licence](https://img.shields.io/badge/licence-MIT-0f8b8d) ![llama.cpp in the browser](https://img.shields.io/badge/llama.cpp-wllama%203.13-7a4fd6) ![WebGPU or CPU](https://img.shields.io/badge/runs%20on-WebGPU%20or%20CPU-f2921d) ![Mac, Windows, Linux](https://img.shields.io/badge/stick-Mac%20%7C%20Windows%20%7C%20Linux-2b3a67)

<img src="docs/screenshots/home.png" alt="Webia's start page: the webia logo, one box, and the modes Chat, Hear, Speak, Image, Music, Video" width="820">

</div>

Webia is a simpler take on my [LvW-harness](https://github.com/Gitguy268/LvW-harness) and [USB LLMS](https://github.com/Gitguy268/usb-llms), and on [Portable-Local-Studio](https://github.com/techjarves/Portable-Local-Studio). Those run native engines next to the browser. Webia runs the models inside the browser tab instead (llama.cpp compiled to WebAssembly, on WebGPU or the CPU), so the USB stick only has to hold files: the page, the models and a tiny program that serves them.

## What it does

| Mode | What you do | Runs on |
|---|---|---|
| Chat | Ask anything, and add a picture to ask about it | llama.cpp (wllama), or [omni.cpp](https://github.com/Gitguy268/omni.cpp) |
| Hear | Record or drop audio and get the text | llama.cpp audio models |
| Speak | Type text and hear it read out, in a built-in voice or one copied from a short recording | llama.cpp voice models |
| Image | Describe a picture and get a 512 × 512 image | SD-Turbo on ONNX Runtime Web (WebGPU) |
| Music | Describe music and get a clip; with Magenta RealTime, add a track and it plays a part along with it | MusicGen on transformers.js, or Google's Magenta RealTime 3 through [Music-M.rs](https://github.com/Gitguy268/Music-M.rs) (WebGPU) |
| Video | Describe a scene and get a short 1280 × 704 clip, very slowly (experimental) | Wan2.2 5B on Karume (WebGPU) |

The **Engine** menu in the header picks what runs GGUF models in Chat, Hear and Speak: llama.cpp through wllama (the default) or omni.cpp's WebAssembly build. Both stay in the tab. omni uses its WebGPU build when the browser has a GPU, memory64 and JSPI (recent Chrome), and its CPU build otherwise. A model folder can ask for omni with `"engine": "omni"` in its `webia.json`. omni doesn't take audio inside a chat or copy a voice from a recording; those need llama.cpp.

A third choice, Native (stick), runs Chat in a program next to the browser instead of in the tab, for models that are too big for a tab. See [Native engines](#native-engines).

The box does three things. Paste a link and it adds that model, with no model loaded it searches Hugging Face, and with one loaded it chats. Links from Hugging Face, ModelScope, GitHub and GitLab work, for a whole repository (Webia offers the sizes and picks Q4_K_M) or for one file. A model's `mmproj` file (what lets it see pictures or hear audio) is found and fetched with it.

<p align="center"><img src="docs/screenshots/chat.png" alt="Chat about a photo of an apple" width="49%"> <img src="docs/screenshots/image.png" alt="A picture made from a sentence" width="49%"></p>

## Start

There is no release download yet, so the kit is built from the source. You need Go 1.24 or newer.

```sh
git clone https://github.com/Gitguy268/webia && cd webia
./start.command          # Mac; start.bat on Windows, sh start.sh on Linux
```

The first start builds `webia-serve`. `sh scripts/build.sh` builds it for Mac, Windows and Linux at once, which a stick needs.

Your browser opens at `http://localhost:7377`. Click a model under Models, or paste a model link in the box.

To make a USB stick, run `sh scripts/build.sh`, format the stick exFAT and copy this folder onto it (or, with Webia running, open USB setup and download the kit zip). On any other computer, plug it in and double-click `start.command` or `start.bat`. The page [webia/setup.html](webia/setup.html) walks through it step by step, with the Gatekeeper and SmartScreen prompts.

<details>
<summary>Without the start file</summary>

Any web server works for the `webia/` folder, for example `python3 -m http.server -d webia 8000`. Then use Models → Use my USB stick to pick the stick's `models` folder: Webia reads the models from there without copying them. Chrome and Edge can also save downloads into that folder; other browsers keep new downloads in their own storage (OPFS). A small service worker (`webia/sw.js`) turns on the headers that multi-threaded WebAssembly needs, which takes one automatic reload.

Opening `index.html` by double-clicking doesn't work, because browsers don't run WebAssembly workers from `file://` pages. The page says so and points to the start file.

</details>

## Models

The ready-to-download list is pinned to a commit, with each file's size and SHA-256 (`scripts/catalog.mjs`).

| Model | For | Size | Licence |
|---|---|---|---|
| SmolLM2 135M | chat (tests) | 105 MB | Apache-2.0 |
| Qwen3.5 0.8B | chat, pictures in | 679 MB | Apache-2.0 |
| SmolVLM 256M | chat, pictures in | 279 MB | Apache-2.0 |
| Qwen3-ASR 0.6B | speech to text | 1.02 GB | Apache-2.0 |
| LFM3-Omni 2B | text to speech, also chat | 1.61 GB | LFM Open License v1.0 |
| Qwen3-TTS 1.7B Base | text to speech in a copied voice | 1.48 GB | Apache-2.0 |
| SD-Turbo | pictures | 2.52 GB | Stability AI non-commercial |
| MusicGen small | music | 659 MB | CC-BY-NC-4.0 |
| Magenta RealTime 3 (q4), from Music-M.rs | music, plays along with a track | 2.10 GB | CC-BY-4.0 and Google's terms of use |
| Magenta RealTime 3 (q8), from Music-M.rs | the same, closer to the original | 3.17 GB | CC-BY-4.0 and Google's terms of use |
| Wan2.2 TI2V 5B (Karume) | video, experimental | 13.0 GB | Apache-2.0 |

Any other llama.cpp GGUF model can be added from a link. Models over about 2 GB need the modern WebAssembly build (64-bit memory), which current Chrome, Edge, Safari and Firefox have; older browsers get a 32-bit build and Webia marks big files as too big there.

<details>
<summary>Where models are kept</summary>

Every place uses the same layout, so one filled by one route works with the others:

```
models/<id>/webia.json    name, kind, licence, files with sizes and SHA-256
models/<id>/<files>       the model files
models/<file>.gguf        a GGUF copied in by hand (shown as a chat model)
```

| Started with | Models are read from | Downloads go to |
|---|---|---|
| `start.command` / `.bat` / `.sh` | the stick, over localhost | the stick (downloaded by `webia-serve`, resumable, checked) |
| any server + picked folder (Chrome, Edge) | the picked folder | the picked folder |
| any server + picked folder (Firefox, Safari, Brave) | the picked folder | the browser's own storage |
| any server, no folder | the browser's own storage | the browser's own storage |

`webia-serve` also lists ModelScope repositories and fetches GitHub release files, because those two hosts don't let a web page do it. It sends model files with `no-store`, so the browser keeps no copy of what is on the stick. Without it, Webia asks for a direct file link, or for the file to be dropped on the page.

</details>

## Native engines

When Webia runs from the stick (or any local start of `webia-serve`), Engine › Native (stick) hands Chat to a native program. `webia-serve` starts it on `127.0.0.1` only and passes its OpenAI API through at `/engine/v1/`. Only one runs at a time, and it stops when Webia stops. On the hosted copies (GitHub Pages, Vercel) the choice is greyed out, because there is no `webia-serve` there to start anything.

| Engine | What it is good for | How Webia gets it | Needs on the computer |
|---|---|---|---|
| [mistral.rs](https://github.com/EricLBuehler/mistral.rs) 0.9.5 | any GGUF chat model from the stick, on Metal or the CPU | downloaded onto the stick the first time you use it (34 to 51 MB), checked against a SHA-256 pinned in `serve/engines.go` | nothing |
| [colibri](https://github.com/JustVugg/colibri) 2.4.0 | big mixture-of-experts models with experts read from disk; also Qwen3, Qwen3.5 and LFM3 GGUFs | the same way (7 to 24 MB) | Python 3, and on a Mac `brew install libomp` |
| [Strata](https://github.com/Niko1221/Strata) | Strata's own large models (Qwen3.8-Flash-Next and others) | not downloaded by Webia: install Strata from its page. Webia uses a Strata that is already serving, or starts your saved Strata setup with `strata launch --no-tui --access local`, never with `--yes`, so it never starts a model download by itself | Strata |

The engines land in `engines/<system>-<processor>/<name>/` on the stick, so one stick can hold the Mac, Windows and Linux builds side by side. They take text only; pictures, Hear and Speak stay on the in-tab engines. Strata answers with its own model whatever chat model is picked.

colibri's model folder records the GGUF's full path, which changes from computer to computer, so Webia makes it again (in the computer's temp folder, under a second) each time colibri starts.

### Live music

With a Magenta RealTime model on the stick, Music mode shows Play live. `webia-serve` downloads [Music-M.rs](https://github.com/Gitguy268/Music-M.rs) 0.1.0 the same way (3 to 4 MB, SHA-256 pinned), starts `music-m serve` on `127.0.0.1:7383` with the model folder, and passes its WebSocket through at `/engine/v1/music/live`. The page sends the microphone to it and plays the accompaniment it sends back, about 0.2 s behind. The box, the part and the guidance sliders change the music while it plays. Use headphones, or the music goes back into the microphone. The tab alone is too slow for this (about 62 ms per 40 ms of music), which is why live runs natively.

AirLLM is not here: it needs Python and PyTorch, which a stick can't bring along. It is in [LvW-harness](https://github.com/Gitguy268/LvW-harness) instead.

## Browsers

| Browser | Runs models on | Notes |
|---|---|---|
| Chrome, Edge | WebGPU or CPU | |
| Safari 26 | WebGPU or CPU | |
| Firefox | CPU | Webia keeps llama.cpp on Firefox's CPU, which is about ten times faster there than its WebGPU |
| Brave | WebGPU or CPU | Saving into a picked folder is off by default |

The menu at the top right picks Auto, WebGPU or CPU. Pictures and video need WebGPU.

## Tested

On a MacBook Air M4 (16 GB), 2026-11-26 to 29. These used Playwright 1.65.1 and real model downloads.

| What | Result |
|---|---|
| `webia-serve` unit tests (range, headers, host and origin checks, resumable checked download, kit zip, path escapes) | pass |
| Unit tests for links, folders and helpers (`node --test tests/unit/*.test.mjs`) | pass, 16 |
| SmolLM2 chat via `webia-serve`, Chromium, WebGPU | answers |
| Qwen3.5 0.8B about a picture of a red circle | "A red circle with a white cross inside" |
| Qwen3-ASR on a spoken English sentence | word for word, with "Webia" heard as "Weeby" |
| LFM3-Omni speaking a sentence, then Qwen3-ASR on its output | transcribed back exactly |
| Qwen3-TTS with a reference recording, then Qwen3-ASR on its output | spoke the sentence (heard back with "Webia" as "Wavia") |
| Switching chat, image, chat, music, chat in one page | each answers |
| SD-Turbo, 512 × 512, Chromium WebGPU | about 20 s with loading, recognisable pictures |
| MusicGen small, 10 s | 30 s to make, tonal (notes C, F, G), not noise |
| Magenta RealTime 3 (q4), 10 s from "funky bass and drums", read from the stick, Chromium WebGPU (`tests/e2e/magenta.mjs`) | 23 s with loading; MusicCoCa similarity to the prompt 0.386, the same as the native q8 build |
| Magenta RealTime 3 (q4), bass part along with a 10 s track | 23 s, the track mixed in, no clipping |
| Magenta RealTime 3 (q4) hosted by a plain web server: downloaded from Hugging Face into the browser's storage, then the same two runs | download and check 61 s; 22 s and 23 s, the same music as from the stick |
| Hosted with a plain server, model in browser storage, Chromium | answers, threads on after the service worker reload |
| Picked stick folder, Firefox (CPU, 8 threads) and WebKit (WebGPU) | answers |
| Kit zip unpacked onto an exFAT disk image, started with `start.command`, model downloaded onto it | answers; a second stick takes the next port |
| Wan2.2 video, 5 frames, read from the stick, Chromium WebGPU | 17.5 minutes, a recognisable cat |
| Live pasted links (`node tests/live/links.mjs`): Hugging Face, ModelScope, GitHub, GitLab, a GitHub release file through `webia-serve` | pass, 8 of 8 |
| Native engines (2026-12-07), kit on an exFAT disk image: mistral.rs downloaded by `webia-serve`, Qwen3 0.6B Q8_0 from the stick, Chromium | "Hi! How can I assist you today?", 16 s including the download; listens on 127.0.0.1 only |
| The same with colibri (Python 3.15, Homebrew libomp) | "Hello!"; switching engines stopped mistral.rs, Ctrl+C on `webia-serve` stopped colibri and its engine |
| Strata through `webia-serve`, against a mock server on Strata's port | attaches and streams; a real Strata model was not run (the smallest one for this Mac is a 68 GB download) |
| Hosted copy (plain web server) | Native (stick) shown greyed out |
| Live Magenta RealTime 3 (q4), 2026-12-09: Music-M.rs downloaded by `webia-serve`, Chromium's fake microphone playing a track, part bass, 30 s (`tests/e2e/magenta-live.mjs`) | music after 2.8 s; 30.2 s of music in 30 s, 35 ms per 40 ms, no gaps; changing the description and part while playing works; Stop live stops the engine |
| `webia-serve` refuses a WebSocket to `/engine/` from another website's page | pass (`TestWebSocketNeedsWebiaOrigin`) |
| `webia-serve` engine tests: listing, cross-origin start refused, model path escapes, zip with `../`, wrong SHA-256 refused, a fake engine streamed through the proxy | pass |

| Not tested | Why |
|---|---|
| Magenta RealTime 3 in Firefox and Safari | only Chromium was driven |
| Live music with a real microphone and a person playing, and on Windows or Linux | only Chromium's fake microphone on this Mac; whether the accompaniment fits was not judged by ear |
| Windows and Linux start files, on real machines | no Windows or Linux computer here; the programs build and the scripts parse |
| A real USB stick on another computer | only an exFAT disk image on this Mac |
| Video longer than 5 frames | not run; the times in the menu are estimates |
| Whether the Qwen3-TTS voice sounds like the reference | not judged |
| Double-clicking `start.command` in Finder | it was run from a shell, so the Gatekeeper prompt was not seen |
| Safari itself (only Playwright's WebKit) | |
| Native engines on Windows and Linux | the download names and hashes are pinned, but not run there |
| colibri on a Qwen3.5 GGUF with fused `attn_qkv_gate` tensors (newer llama.cpp converters) | colibri 2.4.0 refuses it ("missing ... in_proj_qkv"); Qwen3 works |

## Video

Video works, but it is experimental and slow. The model is Wan2.2 TI2V 5B converted for the [Karume](https://github.com/hdae/karume) WebGPU runtime (MIT). It makes 1280 × 704 only, needs a 13 GB download and a GPU with room for about 10 GB of buffers, and a short clip takes many minutes.

<p align="center"><img src="docs/screenshots/video-frames.jpg" alt="Three frames of a video of a cat on grass, made in a browser tab" width="820"></p>

The frames above are from "A cat walks on the grass, realistic style." on a MacBook Air M4: 5 frames, 20 steps, 17.5 minutes. A faint grid pattern is visible. Five frames is a fifth of a second at 24 fps, so Webia plays them at a quarter of the speed. Longer clips (9 or 17 frames) are offered with estimated times, which I haven't measured. The saved WebM has no duration, so the player shows 0:00 and can't scrub.

Webia gives Karume the model as a local directory: byte ranges read from the stick (or from a picked folder), so the 13 GB are not copied into the browser.

## How it works

<details>
<summary>The pieces</summary>

| Path | What |
|---|---|
| `webia/index.html`, `webia/lib/app.js` | the page: box, modes, models panel, conversation |
| `webia/lib/engines/llm.js` | wllama: chat, pictures in, `createTranscription`, `createSpeech` |
| `webia/lib/engines/omni.js` | omni.cpp's worker (`webia/vendor/omni/`), with the same calls as `llm.js` |
| `webia/lib/engines/image.js`, `clip.js` | SD-Turbo: CLIP tokenizer, text encoder, one UNet step at sigma 14.6146, VAE decoder |
| `webia/lib/engines/music.js` | MusicGen through transformers.js, fed from the model folder instead of the network |
| `webia/lib/engines/native.js` | the native engines through `webia-serve` (`/api/engines`, `/engine/v1/`), with the same chat call as `llm.js` |
| `webia/lib/engines/magenta.js` | Magenta RealTime 3 through the Music-M.rs WebAssembly build: one GPU worker and two decoder workers, fed from the model folder |
| `webia/lib/engines/magenta-live.js`, `magenta-io.js` | live Magenta RealTime: the microphone to Music-M.rs through `webia-serve` over a WebSocket, and its music back through an AudioWorklet |
| `webia/lib/engines/video.js` | Wan2.2 through Karume, read as a local directory (byte ranges from the stick), turned into a WebM or MP4 |
| `webia/lib/links.js` | reads Hugging Face, ModelScope, GitHub and GitLab links, groups quants and split files, pairs `mmproj` |
| `webia/lib/library.js` | the three places models live: stick (`webia-serve`), picked folder, browser storage |
| `serve/` | `webia-serve`, Go standard library only: static files with range requests and COOP/COEP, downloads, listing proxy, kit zip, native engines (`serve/engines.go`) |
| `scripts/build.sh` | builds `webia-serve` for macOS arm64/x64, Linux x64/arm64, Windows x64 |

Models load as `Blob`s: a file from a picked folder or the browser's storage is read where it lies, and a file on the stick is streamed over localhost. Only one model is held at a time; switching modes lets the last one go.

</details>

## Licence

MIT, © Lucas Van De Weerd. Bundled libraries and model licences are listed in [NOTICE.md](NOTICE.md). Models are downloaded by you from their own pages and keep their own licences; SD-Turbo and MusicGen are for non-commercial use only.
