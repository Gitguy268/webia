# Changelog

## Unreleased

First version.

- Music: Magenta RealTime 3 through Music-M.rs (WebGPU and WebAssembly). Add a track with the paper clip and it plays a part (bass, drums, other or a mix) along with it; part, length and three guidance strengths sit in the status line.

- One page with one box: chat, search Hugging Face, or paste a model link (Hugging Face, ModelScope, GitHub, GitLab).
- Modes: Chat (with pictures), Hear (speech to text), Speak (text to speech), Image, Music, Video (experimental).
- Models run in the browser tab: llama.cpp through wllama 3.13, SD-Turbo and MusicGen on ONNX Runtime Web, Wan2.2 on Karume. WebGPU or CPU.
- Models live on a USB stick (`webia-serve` with `start.command`, `start.bat`, `start.sh`), in a picked folder, or in the browser's own storage.
- `webia-serve`: static files with range requests and COOP/COEP, resumable checked downloads onto the stick, a listing proxy for ModelScope and GitHub, and a kit zip to copy Webia to another stick.
- USB setup page, step by step for Mac, Windows and Linux.
- Native engines from the stick (Engine › Native): mistral.rs and colibri downloaded by `webia-serve` with pinned SHA-256, or a local Strata; started on 127.0.0.1 and passed through at `/engine/v1/`. Greyed out on hosted copies.
- Hosted on Vercel as well as GitHub Pages.
- Live music from the stick: Play live sends the microphone to Music-M.rs (Magenta RealTime 3) through `webia-serve` and plays its accompaniment back; the description, part and guidance change while it plays. WebSocket upgrades through `webia-serve` now need the Webia page's Origin.
