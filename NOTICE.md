# Notice

Webia is MIT licensed (see `LICENSE`). It ships the following third-party code, each under its own licence. The licence texts are next to the files in `webia/vendor/`.

| Component | Version | Licence | Where | What it does |
|---|---|---|---|---|
| [wllama](https://github.com/ngxson/wllama) | 3.13.0 (`@wllama/wllama`, `@wllama/wllama-compat`) | MIT | `webia/vendor/wllama/` | llama.cpp for the browser: chat, pictures in, speech to text, text to speech |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) (inside wllama's wasm) | as built by wllama 3.13.0 | MIT | `webia/vendor/wllama/*.wasm` | the model runtime |
| [omni.cpp](https://github.com/Gitguy268/omni.cpp) | web build of 0.1.1 (commit c092075; `sh scripts/build-web.sh` in omni.cpp) | MIT | `webia/vendor/omni/` (its bundled licences in `licenses/`) | the other GGUF engine (Engine › omni.cpp): chat, pictures in, speech to text, text to speech; a CPU build and a WebGPU build |
| [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) | 1.22.0-dev.20250409-89f8206ba4 | MIT | `webia/vendor/ai/ort*` | runs SD-Turbo and MusicGen |
| [transformers.js](https://github.com/huggingface/transformers.js) | 3.8.1, bundled with esbuild | Apache-2.0 | `webia/vendor/ai/transformers.js` | MusicGen pipeline and tokenizer |
| [Music-M.rs](https://github.com/Gitguy268/Music-M.rs) | web build of 0.1.0 (`tools/build_web.sh` in Music-M.rs) | Apache-2.0 | `webia/vendor/music-m/` (its `LICENSE` and `NOTICE` there) | runs Magenta RealTime 3: the transformer on WebGPU, the SpectroStream codec and MusicCoCa in WebAssembly |
| [Karume](https://github.com/hdae/karume) | `@karume/models` 0.24.0 (JSR), bundled with esbuild | MIT | `webia/vendor/karume/` | WebGPU runtime for the Wan2.2 video model |
| [ZONOS3-Mini](https://github.com/Zyphra/ZONOS3-Mini) web engine | `studio/dist/web-engine` at commit 77a3baf (`engine.js`, `worker.js`, `codec-worker.js`) | MIT, Copyright (c) 2026 Zyphra, Inc. | `webia/vendor/zonos3-web/` | ZONOS3-Mini voice cloning on WebGPU for LvW-Clone |
| [audio.cpp](https://github.com/0xShug0/audio.cpp) | WebAssembly + WebGPU CLI build at a6e3221 with `audiocpp-reuse-depth.patch` from [re-use-lite](https://github.com/Gitguy268/re-use-lite) | Apache-2.0, Copyright 2026 ShugoAI LLC | `webia/vendor/audiocpp-reuse/` | runs the LvW-Clone cleaner (GGUF) |

One local change: in `webia/vendor/wllama/wllama.js` the worker thread pool is created with `2 * threads + 4` workers instead of `threads`, so the extra threads that llama.cpp's image and audio encoders start always find a worker (otherwise the request hangs). Re-apply it after updating wllama.

`webia/lib/sha256.js` and `webia/lib/audio.js` are trimmed from my own [textarea](https://github.com/Gitguy268/textarea) project (MIT). `webia/lib/engines/clip.js` is a new implementation of CLIP's byte-pair tokenizer, checked token for token against transformers.js.

## Native engines (downloaded or started, not shipped)

`webia-serve` can download these onto the stick from their own GitHub releases, or start them, when you choose them under Engine › Native (stick). None of their code is in this repository.

| Engine | Version | Licence |
|---|---|---|
| [mistral.rs](https://github.com/EricLBuehler/mistral.rs) | 0.9.5 | MIT |
| [colibri](https://github.com/JustVugg/colibri) | 2.4.0 | Apache-2.0 |
| [Strata](https://github.com/Niko1221/Strata) | whatever you installed (not downloaded by Webia) | MIT |

## Ideas from other projects

Nothing below is copied; the ideas are credited.

- [techjarves/Portable-Local-Studio](https://github.com/techjarves/Portable-Local-Studio) (MIT): one portable folder for chat, speech, voice and pictures, a model manager that takes pasted links, a starter list of known-good models.
- My own [USB LLMS](https://github.com/Gitguy268/usb-llms) and [LvW-harness](https://github.com/Gitguy268/LvW-harness) (MIT): the model link syntax (`hf:owner/repo:Q4_K_M`), resumable checked downloads, the exFAT drive layout.
- Microsoft's [onnxruntime-inference-examples SD-Turbo demo](https://github.com/microsoft/onnxruntime-inference-examples) (MIT): the one-step SD-Turbo pipeline and its constants.

## Left out on purpose

- Kokoro TTS through `kokoro-js` was planned, but its `phonemizer` dependency bundles eSpeak NG, which is GPL-3.0. Speech output uses llama.cpp voice models instead.

## Models

Models are not part of Webia and are downloaded by the person using it, from the model's own page. Each keeps its own licence, which Webia shows next to it. The ready-to-download list:

| Model | Licence |
|---|---|
| SmolLM2 135M (bartowski GGUF) | Apache-2.0 |
| Qwen3.5 0.8B (ggml-org GGUF) | Apache-2.0 |
| SmolVLM 256M (ggml-org GGUF) | Apache-2.0 |
| Qwen3-ASR 0.6B (ggml-org GGUF) | Apache-2.0 |
| LFM3-Omni 2B (ggml-org GGUF) | LFM Open License v1.0 (free below $10M yearly revenue) |
| LvW-Clone (Lucasgitguy-co GGUF cleaner + Zyphra ZONOS3-Mini web files) | Apache-2.0 |
| Qwen3-TTS 1.7B Base (ggml-org GGUF) | Apache-2.0 |
| SD-Turbo (schmuell/sd-turbo-ort-web) | Stability AI non-commercial research licence |
| MusicGen small (Xenova ONNX) | CC-BY-NC-4.0, non-commercial |
| Magenta RealTime 3, q4 and q8 (Lucasgitguy-co/Music-M.rs, converted from google/magenta-realtime-3) | CC-BY-4.0 and Google's terms of use (no infringing outputs; Google claims no rights in outputs) |
| Wan2.2 TI2V 5B (hdae/karume-wan2.2, with hdae/karume-umt5-xxl) | Apache-2.0 |

The logo and icon in `webia/img/` are original to this project and MIT licensed with it.

## Optional answer model

LvW-Answer is a separately supplied Qwen3.5 fine-tune (Apache-2.0). Web search uses Retrofind (MIT) over localhost. Neither the model nor the search service is bundled.
