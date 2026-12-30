// Written by scripts/catalog.mjs: the ready-to-download models, pinned to a
// commit, with each file's size and SHA-256. Do not edit by hand.
export const READY = [
  {
    "id": "smollm2-135m",
    "kind": "chat",
    "name": "SmolLM2 135M",
    "engine": "gguf",
    "repo": "bartowski/SmolLM2-135M-Instruct-GGUF",
    "files": [
      {
        "path": "SmolLM2-135M-Instruct-Q4_K_M.gguf",
        "size": 105454432,
        "sha256": "2e8040ceae7815abe0dcb3540b9995eaa1fa0d2ca9e797d0a635ae4433c68c2d"
      }
    ],
    "licence": "Apache-2.0",
    "does": "A tiny test model. Its answers are weak, but it loads in seconds on any computer.",
    "host": "hf",
    "commit": "09816acd5d99df7be770d85ea30822623dab342c",
    "size": 105454432
  },
  {
    "id": "qwen3.5-0.8b",
    "kind": "chat",
    "name": "Qwen3.5 0.8B",
    "engine": "gguf",
    "repo": "ggml-org/Qwen3.5-0.8B-GGUF",
    "files": [
      {
        "path": "Qwen3.5-0.8B-Q4_0.gguf",
        "size": 563036064,
        "sha256": "57d1997790d1744fba5b40a7317df71ea5e2acee28c47e78f0cce39c0703f8cf"
      },
      {
        "path": "mmproj-Qwen3.5-0.8B-Q8_0.gguf",
        "size": 115923616,
        "sha256": "6c956be1be0cedf25f0c0452c0ec3d084608a5207ffca064f28ced88ace4d84d"
      }
    ],
    "licence": "Apache-2.0",
    "vision": true,
    "default": true,
    "does": "Small chat model that can also look at a picture you add. A good first model.",
    "host": "hf",
    "commit": "1c0b5292de5ccd62235595d1557c0d70d46c3d9d",
    "size": 678959680
  },
  {
    "id": "smolvlm-256m",
    "kind": "chat",
    "name": "SmolVLM 256M",
    "engine": "gguf",
    "repo": "ggml-org/SmolVLM-256M-Instruct-GGUF",
    "files": [
      {
        "path": "SmolVLM-256M-Instruct-Q8_0.gguf",
        "size": 175054528,
        "sha256": "2a31195d3769c0b0fd0a4906201666108834848db768af11de1d2cef7cd35e65"
      },
      {
        "path": "mmproj-SmolVLM-256M-Instruct-Q8_0.gguf",
        "size": 103769856,
        "sha256": "7e943f7c53f0382a6fc41b6ee0c2def63ba4fded9ab8ed039cc9e2ab905e0edd"
      }
    ],
    "licence": "Apache-2.0",
    "vision": true,
    "does": "Very small picture describer. Fast, short answers.",
    "host": "hf",
    "commit": "b9e4379657e1450d04d02eec8e345667265b0a00",
    "size": 278824384
  },
  {
    "id": "qwen3-asr-0.6b",
    "kind": "hear",
    "name": "Qwen3-ASR 0.6B",
    "engine": "gguf",
    "repo": "ggml-org/Qwen3-ASR-0.6B-GGUF",
    "files": [
      {
        "path": "Qwen3-ASR-0.6B-Q8_0.gguf",
        "size": 804749536,
        "sha256": "05c9e10cecb37f6fc0cac0e786195dba82f12c15021f0b8a09473dbf3b6f090d"
      },
      {
        "path": "mmproj-Qwen3-ASR-0.6B-Q8_0.gguf",
        "size": 214392544,
        "sha256": "3b5e371a03e7d14bc1b5a66f38ff3c5eec3a99b3f96deb72b3814da9adafb16d"
      }
    ],
    "licence": "Apache-2.0",
    "default": true,
    "does": "Speech to text in many languages. Talk into the microphone or drop an audio file.",
    "host": "hf",
    "commit": "b98bf4381df3b400b929dcaff0dc83b6dafe221b",
    "size": 1019142080
  },
  {
    "id": "lfm3-omni-2b",
    "kind": "speak",
    "name": "LFM3-Omni 2B",
    "engine": "gguf",
    "repo": "ggml-org/LFM3-Omni-2B-GGUF",
    "files": [
      {
        "path": "LFM3-Omni-2B-Q4_K_M.gguf",
        "size": 1099630048,
        "sha256": "cc0879a5ae593a84ea4681535feb30377f1c867f8feda77b3b5b68b7881dea06"
      },
      {
        "path": "mmproj-LFM3-Omni-2B-Q8_0.gguf",
        "size": 506842432,
        "sha256": "279fb3110acc6c20876016f92487006d95507fccb0699b0ef22ae19cc417c79e"
      }
    ],
    "licence": "LFM Open License v1.0 (free below $10M yearly revenue)",
    "default": true,
    "does": "Reads text out loud in a few built-in voices. It can also chat and listen.",
    "host": "hf",
    "commit": "7bfbae08baaede916f3157d91d40f45023a86c64",
    "size": 1606472480
  },
  {
    "id": "qwen3-tts-1.7b",
    "kind": "speak",
    "name": "Qwen3-TTS 1.7B",
    "engine": "gguf",
    "repo": "ggml-org/Qwen3-TTS-12Hz-1.7B-Base-GGUF",
    "files": [
      {
        "path": "Qwen3-TTS-12Hz-1.7B-Base-Q4_K_M.gguf",
        "size": 1035965280,
        "sha256": "8d18c94acb2addd042f97da63c98be144eafa76d0d9495177eab65130cf85129"
      },
      {
        "path": "mmproj-Qwen3-TTS-12Hz-1.7B-Base-Q8_0.gguf",
        "size": 446422912,
        "sha256": "6fd65188839bcd6ecc91b277ad471e22a0edfada4699a0fe82f1165c18cfcce2"
      }
    ],
    "licence": "Apache-2.0",
    "does": "Reads text out loud in the voice of a short recording you give it.",
    "host": "hf",
    "commit": "ca27d74bc954b73dadab5b71ca265d87fc861a7c",
    "size": 1482388192
  },
  {
    "id": "sd-turbo",
    "kind": "image",
    "name": "SD-Turbo",
    "engine": "sdturbo",
    "repo": "schmuell/sd-turbo-ort-web",
    "files": [
      {
        "path": "text_encoder/model.onnx",
        "size": 681393168,
        "sha256": "5d1f5bd3286abf26313a9e87db6fd32e47d8b1b2a84ffdf470884c3fe89497c4"
      },
      {
        "path": "unet/model.onnx",
        "size": 1733430199,
        "sha256": "7468133d9f7babec9cf6636e160188fe25aad206792c0abdaa722edc676963c4"
      },
      {
        "path": "vae_decoder/model.onnx",
        "size": 99094314,
        "sha256": "b37a85f91a982811957abd6cfb617499742309f7b8e253240da3132e533a7605"
      },
      {
        "path": "tokenizer/merges.txt",
        "size": 524619
      },
      {
        "path": "tokenizer/vocab.json",
        "size": 1059962
      },
      {
        "path": "tokenizer/tokenizer_config.json",
        "size": 855
      },
      {
        "path": "tokenizer/special_tokens_map.json",
        "size": 574
      }
    ],
    "licence": "Stability AI non-commercial research licence",
    "default": true,
    "needsGpu": true,
    "does": "Makes a 512 × 512 picture from a sentence in one step. Needs WebGPU.",
    "host": "hf",
    "commit": "ace89b7d2cd849f9a73914cdbb8a3ea60c853dd1",
    "size": 2515503691
  },
  {
    "id": "musicgen-small",
    "kind": "music",
    "name": "MusicGen small",
    "engine": "musicgen",
    "repo": "Xenova/musicgen-small",
    "files": [
      {
        "path": "config.json",
        "size": 7796
      },
      {
        "path": "generation_config.json",
        "size": 224
      },
      {
        "path": "preprocessor_config.json",
        "size": 275
      },
      {
        "path": "tokenizer.json",
        "size": 2422191
      },
      {
        "path": "tokenizer_config.json",
        "size": 20788
      },
      {
        "path": "special_tokens_map.json",
        "size": 2543
      },
      {
        "path": "onnx/text_encoder_quantized.onnx",
        "size": 110443015,
        "sha256": "336afda84d24205409f20e71da691e5c21585e32aa86e3e38d73543ac6d481fc"
      },
      {
        "path": "onnx/decoder_model_merged_quantized.onnx",
        "size": 428422300,
        "sha256": "9dade5431ef5f3690cde7449d8e881b2d596d1ee5c6472752787d7d470d67091"
      },
      {
        "path": "onnx/encodec_decode.onnx",
        "size": 118056304,
        "sha256": "847918300a85c9a8f93333f482c5740e07c4e2599faed839bbec73fd0d588073"
      }
    ],
    "licence": "CC-BY-NC-4.0 (non-commercial only)",
    "default": true,
    "does": "Makes a short piece of instrumental music from a description.",
    "host": "hf",
    "commit": "6a8096dabfff72909ef5eae41461408e29ae20fd",
    "size": 659375436
  },
  {
    "id": "lvw-clone",
    "kind": "speak",
    "name": "LvW-Clone (ZONOS3-Mini)",
    "engine": "zonos3",
    "repo": "Lucasgitguy-co/LvW-Clone-GGUF",
    "host": "hf",
    "commit": "beeab6332a22c2519d30979b99e6097c8da1b07d",
    "zonosCommit": "2921b8821772b0bd10a04456863d21abf9d2f283",
    "licence": "Apache-2.0",
    "needsGpu": true,
    "does": "Speaks in the voice of a short recording you add, in 43 languages. An optional cleaner can tidy a noisy sample first. Needs WebGPU.",
    "files": [
      {
        "path": "cleaner/lvw-clone-cleaner-f16.gguf",
        "size": 5016288,
        "sha256": "52b4340fdeffcf48cddd4dda3cf4af7ac67115b25a07016ec69bd44be12c5169",
        "url": "https://huggingface.co/Lucasgitguy-co/LvW-Clone-GGUF/resolve/beeab6332a22c2519d30979b99e6097c8da1b07d/lvw-clone-cleaner-f16.gguf"
      },
      {
        "path": "web/backbone/manifest.json",
        "size": 33646,
        "sha256": "f814bd3f85cf039b99492f1fce92580adee9b879649bb18ee6d9c52411cd6362",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/backbone/manifest.json",
        "streamed": true
      },
      {
        "path": "web/backbone/shard-000.bin",
        "size": 101007360,
        "sha256": "90a46772c8b081ad5df4ce63a48d2ef16630fab8e96f547093603bc860b1dc30",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/backbone/shard-000.bin",
        "streamed": true
      },
      {
        "path": "web/backbone/shard-001.bin",
        "size": 65155584,
        "sha256": "c0516d4e20f421ee92b4ec87449f48d89ad266f39408e36ba1aca572e64a8c69",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/backbone/shard-001.bin",
        "streamed": true
      },
      {
        "path": "web/backbone/shard-002.bin",
        "size": 54345984,
        "sha256": "9eed55b5cf23af6b88c73cd485b6bbf1fdffbbb51212511149717a858bfd35cc",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/backbone/shard-002.bin",
        "streamed": true
      },
      {
        "path": "web/backbone/shard-003.bin",
        "size": 64696832,
        "sha256": "36847259c95af1398459616cb27ce51978e1e9993eccb675d253d91124fb98ee",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/backbone/shard-003.bin",
        "streamed": true
      },
      {
        "path": "web/backbone/shard-004.bin",
        "size": 67090688,
        "sha256": "cd3c788c83f4c07e38c6df3958ac743c3be6a38dea50e5109446385fcfe692ff",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/backbone/shard-004.bin",
        "streamed": true
      },
      {
        "path": "web/backbone/shard-005.bin",
        "size": 67090688,
        "sha256": "29390aeb6bc52ea192b7d259115922cfe7599d4ca6632f8fcf29e36f6c6adfae",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/backbone/shard-005.bin",
        "streamed": true
      },
      {
        "path": "web/backbone/shard-006.bin",
        "size": 53144320,
        "sha256": "49518efa5d4e382b9da5e4c2537589288acff9e191cbf2deabecc31694523423",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/backbone/shard-006.bin",
        "streamed": true
      },
      {
        "path": "web/backbone/shard-007.bin",
        "size": 67090688,
        "sha256": "e26b316ddcdde1a200529502c60359a0016888df91b7a84b5d633b354c263a68",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/backbone/shard-007.bin",
        "streamed": true
      },
      {
        "path": "web/backbone/shard-008.bin",
        "size": 67090688,
        "sha256": "193fa3416c553b939282c30bfb0468a882a3b3f20c1177baed6155b3545a7b1a",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/backbone/shard-008.bin",
        "streamed": true
      },
      {
        "path": "web/backbone/shard-009.bin",
        "size": 67090688,
        "sha256": "f98db299230cebb19c3022e13c00565d1f598db00774893b1a6f2674c8b045c7",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/backbone/shard-009.bin",
        "streamed": true
      },
      {
        "path": "web/backbone/shard-010.bin",
        "size": 1184000,
        "sha256": "75b3d78bb498e829e4a79255cf21fdf6ec59c1159869557dd887b484d13ba4e0",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/backbone/shard-010.bin",
        "streamed": true
      },
      {
        "path": "web/companions/steer.gguf",
        "size": 204960,
        "sha256": "6e8e3f86e89a09801ce083b9286f43263ec696acfaff72e25aca537aa9efa90c",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/companions/steer.gguf",
        "streamed": true
      },
      {
        "path": "web/laci/index.json",
        "size": 1593,
        "sha256": "d3a2268d523e6fcf1bfc334a6c42f36eeafe66faf46e8f866c9650e0b508b2b2",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/index.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads.json",
        "size": 7495,
        "sha256": "407e47472224c603b9c3a969e7175f35b637e0c1995eb606d5128ec1b2e88528",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_ar.json",
        "size": 7661,
        "sha256": "e8d283a8eb0647015e26e2c6d49d2ec6fa2bd9941e5390e7b30396ca5e035ed6",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_ar.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_bg.json",
        "size": 7608,
        "sha256": "1c4820a421ab318cd62ecc49e52ea4ec9aff520fe510ab54e31a654e394f6828",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_bg.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_bn.json",
        "size": 7654,
        "sha256": "9b49a48f9b7bfaf8857ee759736b786f3940c1890c394a4cdbe679e1f522e45e",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_bn.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_cs.json",
        "size": 7571,
        "sha256": "97ce6b22613053a17463deccbcd4943c1450c4f73210b09e93eec7679683eff1",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_cs.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_da.json",
        "size": 7616,
        "sha256": "bc1971f6054b465b939141bb06d0d07682501e74652fa0023d3f0a2db0c70146",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_da.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_de.json",
        "size": 7539,
        "sha256": "5029f11f7a75c02f68229f87f774e0440dc7bc98c091e8086828a1645d200645",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_de.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_el.json",
        "size": 7603,
        "sha256": "511ccc46c94476a01a0fe3fd96ee2b7e8926b1e5852772000faa9df54e92cee7",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_el.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_es.json",
        "size": 7571,
        "sha256": "20f0e8fae411ca651ddf6ae7fcab63e6b2d94340aa5497ca541b349feeb2d754",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_es.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_fi.json",
        "size": 7580,
        "sha256": "7b7ece889fef904c39ca569d882746d61b105c37a348838041a72aa2164c43ef",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_fi.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_fr.json",
        "size": 7571,
        "sha256": "6ceacd45c4618504350532eb5c2628aec69ac8f18911256fa4378653216733d3",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_fr.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_gu.json",
        "size": 7362,
        "sha256": "2282bc9873b50cd86e0fe84e0d4478df0558cbfbea9f5e0683f80de6fbe1383f",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_gu.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_he.json",
        "size": 7639,
        "sha256": "4cb8baae3d74b3099a68c07e9c69dc388b5c05755ee3544bd2da0860e1ba3956",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_he.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_hi.json",
        "size": 7579,
        "sha256": "0ef8179db4db8e29014faaebdbab9494d33a2974cf21405a884d6269eca1630a",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_hi.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_hu.json",
        "size": 7614,
        "sha256": "8d42f5c087bb205a2e67509324ce999c5cdb56b26fd29685664bc8fe10dce143",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_hu.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_id.json",
        "size": 7597,
        "sha256": "0b2fe2fbc497b4f821d83488061ca32e6283ce2080975d4986e7c209a619dbad",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_id.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_it.json",
        "size": 7557,
        "sha256": "bd1ab97819057fd0b7c1cb6577a646118b42e1ba7568dff4ee379e925a74e2e7",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_it.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_ja.json",
        "size": 7584,
        "sha256": "1da810b373a7ddc591ffc654de363d8024821a407665083748c3eef5bf3e233a",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_ja.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_ka.json",
        "size": 7568,
        "sha256": "854646c45094c81f5ff1cd7719a6eba1e13d45ed05676b3b4d2fe68ce14649cf",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_ka.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_kn.json",
        "size": 7698,
        "sha256": "0a0cf44eab3ebd28266e91750b32383d1e0ac5aa7a87a1e3d812145530b74307",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_kn.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_ko.json",
        "size": 7566,
        "sha256": "b5ef1551a418333ddc37a74078a825da718ac6434400a46efa98f5e5472c9fb9",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_ko.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_ml.json",
        "size": 7639,
        "sha256": "99d02ad7afeebe8f08b51ad2b6cde84c2a689c49c5644aab1693ff4937a1b66f",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_ml.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_mr.json",
        "size": 7591,
        "sha256": "94d5414ef4c5a76a37b9bce02045e08b5f9a75bffca8379e9411301fcece8a27",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_mr.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_ms.json",
        "size": 7564,
        "sha256": "723dd6e8c6a63f7eb157c12e9676d7b8ee44de2253a32887bb64483df874a70e",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_ms.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_nl.json",
        "size": 7626,
        "sha256": "5a28c72337284768512d274052e76e06a2b804447fcb0b7840740bbf77b631fe",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_nl.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_no.json",
        "size": 7566,
        "sha256": "2ce69edde434697ce97e10e4b7c65fbc90bd1d075533dbd1abd27e99d1774a6f",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_no.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_or.json",
        "size": 7434,
        "sha256": "ce438e2cdcfa6e21ee9cddddeb03ea3fae519e8c81ed5a6b485ac03c356490b5",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_or.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_pa.json",
        "size": 7582,
        "sha256": "06ab88201f37b55b5f8ec87fcf9f28e002fc2ca3d983e5257bc2359d3aba531a",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_pa.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_pl.json",
        "size": 7569,
        "sha256": "627b2d45c108d7be9afe0d603c24bdff69504145b750b1e3ef06065bad940e45",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_pl.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_pt.json",
        "size": 7557,
        "sha256": "cd675f1943ef3b06ee4d33a9c8fc55c0b3d0b41aedcf538889c89965b75036fb",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_pt.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_ro.json",
        "size": 7574,
        "sha256": "f42815de5929d821cbba40497e97d9cae284791b0651445d825f67e15f1205c9",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_ro.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_ru.json",
        "size": 7573,
        "sha256": "63be82dca8a36445affdfd6483f31b5f4d3c0770a37b98cb791857a91d7fea3c",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_ru.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_sk.json",
        "size": 7578,
        "sha256": "a9323f447a98d91af68d1f5d69f703f833f14f23467ddfe122ff052761127422",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_sk.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_sv.json",
        "size": 7584,
        "sha256": "b710183a79178c6aa2ebe2699ec5947f6e1308d21107c166caf161f98c59af3b",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_sv.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_ta.json",
        "size": 7452,
        "sha256": "4b441fdbfa47587b560c1e3cef388aa0842191fc15c651b81cd65e3c88a6b8e0",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_ta.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_te.json",
        "size": 7459,
        "sha256": "c93da663899e460d08de7b158f765e963e231137369c2f7458240aaf3b4a2acf",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_te.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_th.json",
        "size": 7630,
        "sha256": "b882630f4dfd28a1f610b99a9cdc3f8b22ce3abaa1b6b84d273149e32bbc0c92",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_th.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_tl.json",
        "size": 7602,
        "sha256": "6e76d81cff51edff3acf96b3bc52891e7c9aa02b1b217d5c8561287bafffb381",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_tl.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_tr.json",
        "size": 7679,
        "sha256": "f48baeea20cdb4bb84b84175a00a8a2307fcb4c5e0978bbb77aa7c856ed7a22e",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_tr.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_uk.json",
        "size": 7631,
        "sha256": "f5f6c66f31281e287b21b45cf6b4ab722349e8299c48ed1c0396135edb44c6cc",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_uk.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_ur.json",
        "size": 7628,
        "sha256": "bc2c557897ceafcfa8494f8321fa87c22b4b1ce5ae14b2407a91d843a3ffae32",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_ur.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_vi.json",
        "size": 7644,
        "sha256": "0ed6768e0fa3aa1a5c444319dbbe813137d0a4083bc0c1dc53bedb06b9635030",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_vi.json",
        "streamed": true
      },
      {
        "path": "web/laci/zonos3_mini_heads_zh.json",
        "size": 7558,
        "sha256": "e8ef4f98d7738ca3a5768a125cad4a7362297580f9fcc46581c3eb025fd9273f",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/laci/zonos3_mini_heads_zh.json",
        "streamed": true
      },
      {
        "path": "web/spk/manifest.json",
        "size": 124805,
        "sha256": "2802fdcadbd5dc78c024563a7526800b2727f79002f52c5c2c9bb98c15cbbad4",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/spk/manifest.json",
        "streamed": true
      },
      {
        "path": "web/spk/shard-000.bin",
        "size": 45324544,
        "sha256": "59fd4b33f87e4cfb6767d926cdca75d01f38b7a324939a8a0304d089477697b6",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/spk/shard-000.bin",
        "streamed": true
      },
      {
        "path": "web/voices/English/Cillian_en-Irish_M_1.codes.npy",
        "size": 5928,
        "sha256": "dadae1124c63cda7a0627fd282d54aa255a8800155eae1b9da54b08b345c2f10",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Cillian_en-Irish_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Cillian_en-Irish_M_1.embedding.npy",
        "size": 896,
        "sha256": "f3125fae2f679fb5c8128d308ddd02986fd7d914975d17cc6dadf9eb130b1061",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Cillian_en-Irish_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Cillian_en-Irish_M_1.wav",
        "size": 852644,
        "sha256": "d43eda64c4928dfb30ecf547e4a00100b8f83ed0eb5c1e07116725794da72ea2",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Cillian_en-Irish_M_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/English/Imogen_en-British_F_1.codes.npy",
        "size": 7728,
        "sha256": "c906f6c405c9078607fe9c54cf1b71ef0e112839490499e34bf8791ed1ad7e86",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Imogen_en-British_F_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Imogen_en-British_F_1.embedding.npy",
        "size": 896,
        "sha256": "683424b91faeade48c8a92e05e1c3679366abbba443ef62eccba8dc40de48e9e",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Imogen_en-British_F_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Imogen_en-British_F_1.wav",
        "size": 1117244,
        "sha256": "dde4691a6ccd95f4928fbbc4e2d49089824b264575bc0bf0ac4986dd2f8082c5",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Imogen_en-British_F_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/English/Jett_en-energetic_M_1.codes.npy",
        "size": 6608,
        "sha256": "8f32e946509673ae422c37cc9b79957cb569f212360745f9110d343f6f1f9f2c",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Jett_en-energetic_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Jett_en-energetic_M_1.embedding.npy",
        "size": 896,
        "sha256": "624b749d220dac7fdcda479b1964cb8f7de58c838c1357f2f0161dac06e34f48",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Jett_en-energetic_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Jett_en-energetic_M_1.wav",
        "size": 952604,
        "sha256": "107c8350f191d47401da6844158528d0f493cbf46be4dee6bb81dd71bc052619",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Jett_en-energetic_M_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/English/Morgana_en-witch_F_1.codes.npy",
        "size": 12448,
        "sha256": "2f60227a9f7cdc6ce696548f4c28c199d3f5afeadf7317a1bde132575a1ed731",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Morgana_en-witch_F_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Morgana_en-witch_F_1.embedding.npy",
        "size": 896,
        "sha256": "a817387697c43138639aa1e52a9e42d9f3a629655e0faea5ac8565eb8e57c091",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Morgana_en-witch_F_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Morgana_en-witch_F_1.mp3",
        "size": 329812,
        "sha256": "8fec617ca7a4044f930c108ded0daf814ca93e61d97a7df626373aa182240ece",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Morgana_en-witch_F_1.mp3",
        "streamed": true
      },
      {
        "path": "web/voices/English/Rupert_en-British_M_1.codes.npy",
        "size": 8048,
        "sha256": "abf42171c7402fea5888ec350a50b64fd78777e44d7caf665c04e4e2b629fc79",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Rupert_en-British_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Rupert_en-British_M_1.embedding.npy",
        "size": 896,
        "sha256": "0c68e699376dbafdc1ab0fadc133f48e7df9cb33b3a7b80b05f42c5c0aad8fa7",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Rupert_en-British_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Rupert_en-British_M_1.wav",
        "size": 1164284,
        "sha256": "3743b94cfc35c004fb5c2bcc9c2a537b605e3e15d4677e2b5b811bc18d95151e",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Rupert_en-British_M_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/English/Sakura_en-anime_F_1.codes.npy",
        "size": 9168,
        "sha256": "4b8c8288b45e1a3ff5aa3adc05a4af386f5889e9ab47902ff36f9daa8900ded2",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Sakura_en-anime_F_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Sakura_en-anime_F_1.embedding.npy",
        "size": 896,
        "sha256": "daf3e82d2e6f2ce2fe90c73473a312a721295ae7f85763f99c87ee2f861063a9",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Sakura_en-anime_F_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Sakura_en-anime_F_1.wav",
        "size": 1328924,
        "sha256": "01e8f47241546efd1223bd1cac09ea81f1d9ae2cf3148260f37413f05db40229",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Sakura_en-anime_F_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/English/Savannah_en-American_F_1.codes.npy",
        "size": 6968,
        "sha256": "f6e450fea8fa521c6be32b64fc61f48d6f9fd8301fe5759abd2315ce6ac946fb",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Savannah_en-American_F_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Savannah_en-American_F_1.embedding.npy",
        "size": 896,
        "sha256": "dd81587e66f96fb62da47ef13d5d867de464ca386a83f01b4403cdd19629ca6c",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Savannah_en-American_F_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Savannah_en-American_F_1.mp3",
        "size": 183527,
        "sha256": "f8d5eaf8f6c18a0a3b452652da62d821f819d4e95f6347aa29986a503e219d14",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Savannah_en-American_F_1.mp3",
        "streamed": true
      },
      {
        "path": "web/voices/English/Thaddeus_en-announcervoice_M_1.codes.npy",
        "size": 9368,
        "sha256": "5c76de5bf16fd10282fced313c6c00a03fa2150b1df4c2382e19c6cbad65f179",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Thaddeus_en-announcervoice_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Thaddeus_en-announcervoice_M_1.embedding.npy",
        "size": 896,
        "sha256": "fc8e21356730988aa20da70123991404345e0bdbfe3afe31e6371d8d93095461",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Thaddeus_en-announcervoice_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Thaddeus_en-announcervoice_M_1.mp3",
        "size": 247474,
        "sha256": "c7fc96a18645b129b1e55659379ba796f5cfd70a800068b977d37f1254e93c52",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Thaddeus_en-announcervoice_M_1.mp3",
        "streamed": true
      },
      {
        "path": "web/voices/English/Willow_en-asrm_F_1.codes.npy",
        "size": 15048,
        "sha256": "29ca4c14c16bb09b2bc48bb93f2d5a56327558d64271e54ebd1f713a4204905b",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Willow_en-asrm_F_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Willow_en-asrm_F_1.embedding.npy",
        "size": 896,
        "sha256": "6ebb84309f21f1dcbe6371e2355dc98f8ee3d0aee5850c305d06a73fe0a7c222",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Willow_en-asrm_F_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Willow_en-asrm_F_1.wav",
        "size": 2193284,
        "sha256": "6a7574e4b91794390867027eb5c2c2a12f6cef557fc7d804b45f985144a50e5e",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Willow_en-asrm_F_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/English/Wyatt_en-American_M_1.codes.npy",
        "size": 10248,
        "sha256": "7a854f9b66eefa9203a9f752c2a1ec808345b4d72ac34f8547ee776c58e4b72f",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Wyatt_en-American_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Wyatt_en-American_M_1.embedding.npy",
        "size": 896,
        "sha256": "b39d377b653ebaca6bbd4ecd13c382fe16d81f0cfae27217d9b626e5589a0511",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Wyatt_en-American_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/English/Wyatt_en-American_M_1.ogg",
        "size": 147400,
        "sha256": "92c17f6eff4c9612ece96f0efae6f74f8e6b381f8c851ce739cdf0854a5a5831",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/English/Wyatt_en-American_M_1.ogg",
        "streamed": true
      },
      {
        "path": "web/voices/French/Gaspard_fr_M_1.codes.npy",
        "size": 11488,
        "sha256": "34293ea302d3a47c17ab2f8514fb3a3354dc4ad695581d9b2f93fb37476ee1f7",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/French/Gaspard_fr_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/French/Gaspard_fr_M_1.embedding.npy",
        "size": 896,
        "sha256": "6e19a9a545af6a263c00b997368d8396ff8abc761b53dce2a6d4df735f0766e9",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/French/Gaspard_fr_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/French/Gaspard_fr_M_1.mp3",
        "size": 303899,
        "sha256": "b353c4f7cccb9ffd335dde8428cae212373db2cf9c7018afc22cbb8f3d6c949a",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/French/Gaspard_fr_M_1.mp3",
        "streamed": true
      },
      {
        "path": "web/voices/German/Liesel_de_F_1.codes.npy",
        "size": 6928,
        "sha256": "6952aa3383e1181610b3b88115ff2fa20a2a2da0686c9b19f2cf0f57f96ab92e",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/German/Liesel_de_F_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/German/Liesel_de_F_1.embedding.npy",
        "size": 896,
        "sha256": "2d44e40f8c1f43fcabaabf301e14bfc48325bf4596cb04e076d662d8b2724c5d",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/German/Liesel_de_F_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/German/Liesel_de_F_1.mp3",
        "size": 182273,
        "sha256": "1a8909ca74065967d74534f438fcd15b770fc2ec55d2cbe217836a720cfff091",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/German/Liesel_de_F_1.mp3",
        "streamed": true
      },
      {
        "path": "web/voices/German/Wolfgang_de_M_1.codes.npy",
        "size": 7488,
        "sha256": "553a4dd74cc650ea333c49033f5b459e1faa7244cfa4185862cce1a223fe41e1",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/German/Wolfgang_de_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/German/Wolfgang_de_M_1.embedding.npy",
        "size": 896,
        "sha256": "3a0e305b2789f79b843d96628b275b5d8f3f877f89c80e87fe57bf6078901467",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/German/Wolfgang_de_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/German/Wolfgang_de_M_1.mp3",
        "size": 196483,
        "sha256": "5ca32af842970e58c2769f1a191438f44b36e721071e058ed51a8c2febb2f261",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/German/Wolfgang_de_M_1.mp3",
        "streamed": true
      },
      {
        "path": "web/voices/Hindi/Ananya_hi_F_1.codes.npy",
        "size": 7768,
        "sha256": "85288fd646bb836b2424faad617d13f311c4ce129a48d7f9577bbfe29df9aa5b",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Hindi/Ananya_hi_F_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Hindi/Ananya_hi_F_1.embedding.npy",
        "size": 896,
        "sha256": "f7acf756273d86131de701d51b25a7e0b3323d724b7e98a0c890fcf176f85a14",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Hindi/Ananya_hi_F_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Hindi/Ananya_hi_F_1.wav",
        "size": 1123124,
        "sha256": "4c0417c4f1a76d3290281c932a35b5b25b8e4cfe9acb328e24abf68b7f232840",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Hindi/Ananya_hi_F_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/Hindi/Arjun_hi_M_1.codes.npy",
        "size": 7128,
        "sha256": "dec52799002595008cf710381b5eb5f2acf0edd82fb28636c1bbef4aba9df618",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Hindi/Arjun_hi_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Hindi/Arjun_hi_M_1.embedding.npy",
        "size": 896,
        "sha256": "9cb0eb4cc81b79acadedb173e1fbbc0203bf71ea9ae66e56bd76393386f25815",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Hindi/Arjun_hi_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Hindi/Arjun_hi_M_1.wav",
        "size": 1029044,
        "sha256": "760b13421993d4d453cf9c3ce789da2425922c54a483a1e1d2daff3a226a6043",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Hindi/Arjun_hi_M_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/Italian/Ginevra_it_F_1.codes.npy",
        "size": 6808,
        "sha256": "91e5f1a6ccc71d55840e4277a4f00c900e01e446e956949a5651c2e5657f2d4f",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Italian/Ginevra_it_F_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Italian/Ginevra_it_F_1.embedding.npy",
        "size": 896,
        "sha256": "950ecf44f57fd053effd83c65f7f35059df0dcd1bb99dbc197b6649507171621",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Italian/Ginevra_it_F_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Italian/Ginevra_it_F_1.mp3",
        "size": 179347,
        "sha256": "8dc9a8ebaa97b6c9a32aab707f1384a37d275e9a001029fedbfe7897a92514d9",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Italian/Ginevra_it_F_1.mp3",
        "streamed": true
      },
      {
        "path": "web/voices/Italian/Lorenzo_it_M_1.codes.npy",
        "size": 7488,
        "sha256": "e25cc35719d796ba7ace4a0ec563d159cfe31e978f78098b126b2a8c7f3fbc02",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Italian/Lorenzo_it_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Italian/Lorenzo_it_M_1.embedding.npy",
        "size": 896,
        "sha256": "a355bb33b907130985b74eae3fa05e4aa19d7fe7233f26c0416afad0726c2367",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Italian/Lorenzo_it_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Italian/Lorenzo_it_M_1.mp3",
        "size": 196483,
        "sha256": "be0f69f123a15d1c7c1100abf94c6f1c649034f16239f2926a87f20550d2ebcb",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Italian/Lorenzo_it_M_1.mp3",
        "streamed": true
      },
      {
        "path": "web/voices/Korean/Minjun_ko_M_1.codes.npy",
        "size": 7288,
        "sha256": "2b40a0d108b5188be2fb8695eb0f28b5a6f16c4dd485fba4ab82876b46e79522",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Korean/Minjun_ko_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Korean/Minjun_ko_M_1.embedding.npy",
        "size": 896,
        "sha256": "ab3d9c60c3f36080fd7e9eebd20c8ece42059236dd83f19980e5e4dbca94fc4e",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Korean/Minjun_ko_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Korean/Minjun_ko_M_1.wav",
        "size": 1052564,
        "sha256": "c1c1e59241314afe001d565ab4e0c92224f598f6bbc1e4aaaac2ce5b036d16aa",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Korean/Minjun_ko_M_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/Korean/Seoyeon_ko_F_1.codes.npy",
        "size": 7048,
        "sha256": "d6ca0cb788e610d56b02824108aa7c54e115bdab1eaeca81330b1475f6de9d15",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Korean/Seoyeon_ko_F_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Korean/Seoyeon_ko_F_1.embedding.npy",
        "size": 896,
        "sha256": "dddb6aa68c3febe83ca656c959f4d78246c72e011cde72c3745d1a46a37d8345",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Korean/Seoyeon_ko_F_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Korean/Seoyeon_ko_F_1.wav",
        "size": 1017284,
        "sha256": "558801500e68ee38fabca81c12fe2f7ec763e989e94430b3573be3df2e0ebf30",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Korean/Seoyeon_ko_F_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/Mandarin Chinese/Haoran_zh-energetic_M_1.codes.npy",
        "size": 6608,
        "sha256": "033e6e1acb03cacf2dc9278f752c43774224747e3aa91882113422ab35dbfbb6",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Mandarin%20Chinese/Haoran_zh-energetic_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Mandarin Chinese/Haoran_zh-energetic_M_1.embedding.npy",
        "size": 896,
        "sha256": "b056f91bcbf4ffda432459f8c6a80b37cdc98cd82fd296e29cf2584325809c6c",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Mandarin%20Chinese/Haoran_zh-energetic_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Mandarin Chinese/Haoran_zh-energetic_M_1.mp3",
        "size": 173914,
        "sha256": "ddd027b458401d46f893d51e42cbd0c7d9634592a7401a43127c1a639215d6be",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Mandarin%20Chinese/Haoran_zh-energetic_M_1.mp3",
        "streamed": true
      },
      {
        "path": "web/voices/Mandarin Chinese/Meilin_zh-energetic_F_1.codes.npy",
        "size": 6888,
        "sha256": "8a3b3aef695ca75788eea98d94d8580d2147c783f427e08cf4ed2d66ecf5c4c6",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Mandarin%20Chinese/Meilin_zh-energetic_F_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Mandarin Chinese/Meilin_zh-energetic_F_1.embedding.npy",
        "size": 896,
        "sha256": "8430a2852291d874f327666d05bd15ee854a009cc54b9d3cdba9005d6bc7f59b",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Mandarin%20Chinese/Meilin_zh-energetic_F_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Mandarin Chinese/Meilin_zh-energetic_F_1.wav",
        "size": 993764,
        "sha256": "4200f7e397be1ff2a5dac9169daba8338af911e12cf47e925999016d65969612",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Mandarin%20Chinese/Meilin_zh-energetic_F_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/Portuguese/Leonor_pt_F_1.codes.npy",
        "size": 7448,
        "sha256": "56f4c8d2d6f856305e250966710fa7669244ef1d86ffd82659ade969755c7f88",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Portuguese/Leonor_pt_F_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Portuguese/Leonor_pt_F_1.embedding.npy",
        "size": 896,
        "sha256": "c4074805d713ac20444253f1b98f814b7f27c43b6ab29bb2f0feeaaae8f7e4b2",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Portuguese/Leonor_pt_F_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Portuguese/Leonor_pt_F_1.wav",
        "size": 1076084,
        "sha256": "4cb21b761a7c808b2552451485ca14b32529b68294ef4b478c96665cabc8fcd1",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Portuguese/Leonor_pt_F_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/Portuguese/Thiago_pt_M_1.codes.npy",
        "size": 8848,
        "sha256": "b63efbc88127b88ad89740eed377a0f1600c4e2ae0deb030e574f8b7b9c6c667",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Portuguese/Thiago_pt_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Portuguese/Thiago_pt_M_1.embedding.npy",
        "size": 896,
        "sha256": "fd1eee487091ef60636fe08cbafc15133c34a3f697629e1057e749c5b9893dc0",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Portuguese/Thiago_pt_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Portuguese/Thiago_pt_M_1.wav",
        "size": 1281884,
        "sha256": "c2c02110a5f10765a9bf9c533a6cbf25bb39fca3bf23023f58b70a3a67fe89d2",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Portuguese/Thiago_pt_M_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/Spanish/Rodrigo_es_M_1.codes.npy",
        "size": 6408,
        "sha256": "1d6ff61ab49a2f3cfeb116afa80adcc33290cd5c7d7cb4c50181f4359c52b1c0",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Spanish/Rodrigo_es_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Spanish/Rodrigo_es_M_1.embedding.npy",
        "size": 896,
        "sha256": "0305b7ab40d5d4a1df07ed7aa1c164f64ede1ac4b6250fa56383b4c3ae03e1e1",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Spanish/Rodrigo_es_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Spanish/Rodrigo_es_M_1.wav",
        "size": 923204,
        "sha256": "2559c50978b50ad660b82528558047a684b1ff6d3c91dd59691a3c0c13c4eaf5",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Spanish/Rodrigo_es_M_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/Spanish/Ximena_es_F_1.codes.npy",
        "size": 7968,
        "sha256": "b571c52d7543867bb2299e0626cea9d6f6c6c9a3bffabc85570baf08897dafb9",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Spanish/Ximena_es_F_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Spanish/Ximena_es_F_1.embedding.npy",
        "size": 896,
        "sha256": "b9cc1284c52003705619b37f2c25c59e170d2c70650af39e5692b2fe91782bd6",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Spanish/Ximena_es_F_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Spanish/Ximena_es_F_1.wav",
        "size": 1152524,
        "sha256": "6b029ff5ef03907d401d92d9fe037d14ea6eb363c0d4e78512fc13c7b6eedfc0",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Spanish/Ximena_es_F_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/Telugu/Chaitanya_te_M_1.codes.npy",
        "size": 6368,
        "sha256": "7003a4812a759171470f3187955e1b5c27f37bd449eb4bc012d7ac8620d0e9f7",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Telugu/Chaitanya_te_M_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Telugu/Chaitanya_te_M_1.embedding.npy",
        "size": 896,
        "sha256": "ca818012cf5656d12eb3bccdfad4086831a6a892f8e7bf2277ca11bf921e5eb7",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Telugu/Chaitanya_te_M_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Telugu/Chaitanya_te_M_1.wav",
        "size": 917324,
        "sha256": "327c73a145533f1cb874736e9194048a22a43a10e74c7b9b8c354306068c54b0",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Telugu/Chaitanya_te_M_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/Telugu/Sravya_te_F_1.codes.npy",
        "size": 6928,
        "sha256": "e938016bb413c48bb5deb0bf80515f646bd5b7374f5bfb4d616a8ba3e254f373",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Telugu/Sravya_te_F_1.codes.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Telugu/Sravya_te_F_1.embedding.npy",
        "size": 896,
        "sha256": "a62e330ccfe900dbc4caac3e57d661adf284da8c967072dbe91bab154df79c0f",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Telugu/Sravya_te_F_1.embedding.npy",
        "streamed": true
      },
      {
        "path": "web/voices/Telugu/Sravya_te_F_1.wav",
        "size": 999644,
        "sha256": "931ba97b7fd35bd808d32e4bf082c07da1fe7a813e469336d6eeeac83e7a42a8",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/Telugu/Sravya_te_F_1.wav",
        "streamed": true
      },
      {
        "path": "web/voices/voices.json",
        "size": 5760,
        "sha256": "03d584a4faa2ac71a9c278c12a61d9099dd98e8ae3e2cb225640ad01af0a41bb",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/voices/voices.json",
        "streamed": true
      },
      {
        "path": "web/zac/manifest.json",
        "size": 36774,
        "sha256": "67e7fcb7a89a216f1866cc96c5a308ef474fc6168862ca856ef51ea59fcab0ff",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/zac/manifest.json",
        "streamed": true
      },
      {
        "path": "web/zac/shard-000.bin",
        "size": 6291456,
        "sha256": "10bd894273348c1591287cf452d247d1378a41dade7d343b3daa760d9ed20aae",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/zac/shard-000.bin",
        "streamed": true
      },
      {
        "path": "web/zac/shard-001.bin",
        "size": 75497472,
        "sha256": "0fc3557b110124dc8d9f71900b85c39e758a000b6405134b33a7cc17ac8a03fc",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/zac/shard-001.bin",
        "streamed": true
      },
      {
        "path": "web/zac/shard-002.bin",
        "size": 66758656,
        "sha256": "5c54ccdde348b10fcf36029d55d54d021344b81abbcfcdc5197cba19f97013e4",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/zac/shard-002.bin",
        "streamed": true
      },
      {
        "path": "web/zac/shard-003.bin",
        "size": 67106816,
        "sha256": "234f64c8b089ff2b69a7fb4f2a0b3bc6167b657ea9b54298513c5fb5666c45cf",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/zac/shard-003.bin",
        "streamed": true
      },
      {
        "path": "web/zac/shard-004.bin",
        "size": 29884152,
        "sha256": "c15a760b8a8164e9922fb59fd798c4295e2a31d308e3853db3d3b63ac6f1fe2e",
        "url": "https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/2921b8821772b0bd10a04456863d21abf9d2f283/web/zac/shard-004.bin",
        "streamed": true
      }
    ],
    "size": 993159083
  },
  {
    "id": "music-m-q4",
    "kind": "music",
    "name": "Magenta RealTime 3 (q4)",
    "engine": "music-m",
    "quant": "q4",
    "repo": "Lucasgitguy-co/Music-M.rs",
    "files": [
      {
        "path": "q4/config.json",
        "size": 425
      },
      {
        "path": "q4/model-00001-of-00003.safetensors",
        "size": 494036560,
        "sha256": "99206400a7d716fd64167327970c50034f14052c8ff2443ffdedfbb58015dd78"
      },
      {
        "path": "q4/model-00002-of-00003.safetensors",
        "size": 499241888,
        "sha256": "b229d6eaf647b7d09ebcab5d66fe67443f24bcc889a8184cf730fe8ff87b2dc9"
      },
      {
        "path": "q4/model-00003-of-00003.safetensors",
        "size": 425127304,
        "sha256": "66d4d8513842bdc0653f4604b40c1aa11ebff3559154e7c07d1084bb661a772d"
      },
      {
        "path": "spectrostream/codec.safetensors",
        "size": 102505976,
        "sha256": "46ae454019d88b13a774507eb8a77312264cb737043ef5c280acc23126f2c780"
      },
      {
        "path": "musiccoca/spm.model",
        "size": 517448,
        "sha256": "ff325a99b61ba5726cf6437cde6eefbb633dbaa363a684f7a97ed99b55202cca"
      },
      {
        "path": "musiccoca/text_encoder.tflite",
        "size": 418674324,
        "sha256": "e1222e3418cbe8cc2623939571bae8e9ab6f0d511404b0d83da69f4e6e11b272"
      },
      {
        "path": "musiccoca/pretrained_vector_quantizer.tflite",
        "size": 72422108,
        "sha256": "7a8a19e2119ad405818eae84a331a970f1a582b3389d4bfd27814f75b455a444"
      },
      {
        "path": "musiccoca/mapper.tflite",
        "size": 86166664,
        "sha256": "2f9743cc8f121a588b69c7f4d79a2a4111ce81864cbde8830054cd5e97f3d717"
      }
    ],
    "licence": "CC-BY-4.0 and Google's terms of use",
    "needsGpu": true,
    "does": "Google's live music model. Describe music, or add a track and pick a part, and it plays along. Needs WebGPU.",
    "host": "hf",
    "commit": "42534e00e36c3ac1690688728d0bfba7d93f800f",
    "size": 2098692697
  },
  {
    "id": "music-m-q8",
    "kind": "music",
    "name": "Magenta RealTime 3 (q8)",
    "engine": "music-m",
    "quant": "q8",
    "repo": "Lucasgitguy-co/Music-M.rs",
    "files": [
      {
        "path": "q8/config.json",
        "size": 530
      },
      {
        "path": "q8/model-00001-of-00006.safetensors",
        "size": 490508624,
        "sha256": "197995e9e68957e6e07886d2f28eb1f751a853f856998996594ab222dc6c7032"
      },
      {
        "path": "q8/model-00002-of-00006.safetensors",
        "size": 495143656,
        "sha256": "4f0d4c55fbe38bcebbb759d0e31ec02ca8c77df7dbbb395d3c5e67cd374fd2b8"
      },
      {
        "path": "q8/model-00003-of-00006.safetensors",
        "size": 498485760,
        "sha256": "f384ab88a9cf5d91baafb4101cbb54861b184d4045722a2e1625b12a79e593ff"
      },
      {
        "path": "q8/model-00004-of-00006.safetensors",
        "size": 478367640,
        "sha256": "fbf11192ddd64c9f65dabc89b1a696885a38c31c31bfa7d26159f062e9a2d855"
      },
      {
        "path": "q8/model-00005-of-00006.safetensors",
        "size": 498614920,
        "sha256": "eb7f78497f045b3f015ab1483730b85cfd6ab1be9fa872f2b30d2d8b5c41377e"
      },
      {
        "path": "q8/model-00006-of-00006.safetensors",
        "size": 26832704,
        "sha256": "45f1d562863ac0f696cc4abb91c3d0fc77d356088588dddb59fdc7cff43591c2"
      },
      {
        "path": "spectrostream/codec.safetensors",
        "size": 102505976,
        "sha256": "46ae454019d88b13a774507eb8a77312264cb737043ef5c280acc23126f2c780"
      },
      {
        "path": "musiccoca/spm.model",
        "size": 517448,
        "sha256": "ff325a99b61ba5726cf6437cde6eefbb633dbaa363a684f7a97ed99b55202cca"
      },
      {
        "path": "musiccoca/text_encoder.tflite",
        "size": 418674324,
        "sha256": "e1222e3418cbe8cc2623939571bae8e9ab6f0d511404b0d83da69f4e6e11b272"
      },
      {
        "path": "musiccoca/pretrained_vector_quantizer.tflite",
        "size": 72422108,
        "sha256": "7a8a19e2119ad405818eae84a331a970f1a582b3389d4bfd27814f75b455a444"
      },
      {
        "path": "musiccoca/mapper.tflite",
        "size": 86166664,
        "sha256": "2f9743cc8f121a588b69c7f4d79a2a4111ce81864cbde8830054cd5e97f3d717"
      }
    ],
    "licence": "CC-BY-4.0 and Google's terms of use",
    "needsGpu": true,
    "does": "The same, a bit closer to the original and slower. For a stick with room to spare.",
    "host": "hf",
    "commit": "42534e00e36c3ac1690688728d0bfba7d93f800f",
    "size": 3168240354
  },
  {
    "id": "wan2.2-5b",
    "kind": "video",
    "name": "Wan2.2 5B (experimental)",
    "engine": "karume",
    "repo": "hdae/karume-wan2.2",
    "host": "hf",
    "commit": "3e1eb7ff9528c07fd1d6468347e8a648f23191d5",
    "quant": "f16+dit8",
    "licence": "Apache-2.0",
    "needsGpu": true,
    "default": true,
    "does": "Makes a short 1280 × 704 video clip from a sentence. Very slow: about 17 minutes for 5 frames on a MacBook Air M4.",
    "files": [
      {
        "path": "hdae/karume-wan2.2/karume.json",
        "size": 37854,
        "sha256": "2b15e15c109123768a87f816d2cb3eb59659e3c92ba865fe61a0ebc1de27a92d",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/karume.json"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_encoder_pre/model.f16-00001-of-00003.krm",
        "size": 66253,
        "sha256": "438df52fa21c37d8907de3c49e41ba72d40f94cb6aa1918b7d391bfbc532f7f0",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_encoder_pre/model.f16-00001-of-00003.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_encoder_pre/model.f16-00002-of-00003.krm",
        "size": 196,
        "sha256": "9f39d0c14f2ba196035025e2bcdae90ec1ac367fe0a4d131139821a6529b60bb",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_encoder_pre/model.f16-00002-of-00003.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_encoder_pre/model.f16-00003-of-00003.krm",
        "size": 88632960,
        "sha256": "d362d840e5e6883592de1da03ea131b64dc0e83206bd66fb891a4bdaa05862e3",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_encoder_pre/model.f16-00003-of-00003.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_encoder_attn/model.f16-00001-of-00003.krm",
        "size": 5410,
        "sha256": "37275ee9f7af4d9afd77f07bf14e78bb02bbfa9b042729a36288f961dd132b64",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_encoder_attn/model.f16-00001-of-00003.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_encoder_attn/model.f16-00002-of-00003.krm",
        "size": 4,
        "sha256": "30e3f1fa03f2041fbc97857cfba31e93175dd02408fffef90c1c2d510a2cc8d2",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_encoder_attn/model.f16-00002-of-00003.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_encoder_attn/model.f16-00003-of-00003.krm",
        "size": 3289600,
        "sha256": "a529ee005ba12abf3f71743d0ea3d0737f773bb283b74f819cf7edcbbd48e993",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_encoder_attn/model.f16-00003-of-00003.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_encoder_post/model.f16-00001-of-00003.krm",
        "size": 10009,
        "sha256": "a7de802558ef6975bfc9b524a083c9e6a53175b64f36e2d419b616dc7f71e9fc",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_encoder_post/model.f16-00001-of-00003.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_encoder_post/model.f16-00002-of-00003.krm",
        "size": 4,
        "sha256": "30e3f1fa03f2041fbc97857cfba31e93175dd02408fffef90c1c2d510a2cc8d2",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_encoder_post/model.f16-00002-of-00003.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_encoder_post/model.f16-00003-of-00003.krm",
        "size": 15883520,
        "sha256": "c405118e584012d6c724f707be21b607a29f18e33f4278c27d9e4437bd6a6d4b",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_encoder_post/model.f16-00003-of-00003.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00001-of-00026.krm",
        "size": 303163,
        "sha256": "c9de05402f1099e407627e48b0242d2625610e4f1c512765c8408fb001afb754",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00001-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00002-of-00026.krm",
        "size": 57344,
        "sha256": "4f81904a9b06c58572a0e5769b3b4ffb99e7bd4be88ee8c2b64a804f483d9dc6",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00002-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00003-of-00026.krm",
        "size": 260341760,
        "sha256": "e8702f55c2cfa4a258af5a2ab08a5dab2b0952d3a4ee9a5936917d8dc10a79bd",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00003-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00004-of-00026.krm",
        "size": 235126784,
        "sha256": "c36c80a22c1dfb95a64e46f5c658c6564f5264b4d267ff9e61b538255bc9b7a2",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00004-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00005-of-00026.krm",
        "size": 235126784,
        "sha256": "ec75212009a80a35c02f32ec03f7f2a48a245e40062c486ccee893b4548310f6",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00005-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00006-of-00026.krm",
        "size": 251912192,
        "sha256": "6a735847015ab2f6ad0da85161b18cd895de43731dd03e1fd1e8e053c97fd78c",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00006-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00007-of-00026.krm",
        "size": 243548160,
        "sha256": "e035f2ed61ae9b65f2242eacf866a1d83b62643559326fc4f646bbd689e5e204",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00007-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00008-of-00026.krm",
        "size": 235126784,
        "sha256": "75fbb8dffc9ff46903fdb646d35c9dce6fe738806d5b15cad36de56c946c588d",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00008-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00009-of-00026.krm",
        "size": 235126784,
        "sha256": "bdf9623f7db3ee5dec85d9a4407dfed199a536bca63666734543fbc3a08d6f5a",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00009-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00010-of-00026.krm",
        "size": 251912192,
        "sha256": "347f32fe9fe57a47f6b89f0619cd9ac7e5c23408a5337b36433d21138aa69050",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00010-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00011-of-00026.krm",
        "size": 243548160,
        "sha256": "b9236d6d039a2234f13600f77a245b3e93b50711a191fca3ddca6f2b3851558b",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00011-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00012-of-00026.krm",
        "size": 235126784,
        "sha256": "1a579505e729ba48fcdc8503df89d34ecef18d80025827b9aa3d3b82350178fc",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00012-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00013-of-00026.krm",
        "size": 235126784,
        "sha256": "f73aef2afd8922e8d3538915ad5393704f7783925c27b7a5aaf5bc7eff4a8c0b",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00013-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00014-of-00026.krm",
        "size": 251912192,
        "sha256": "554c9c54ec6ecda8ce799ce28c6befa87785111f78d42b17612a19712f6ca71f",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00014-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00015-of-00026.krm",
        "size": 243548160,
        "sha256": "9c33387879ce060d7eb563eabc53963b577efaf182812e68048fd1a7ce0bccd6",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00015-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00016-of-00026.krm",
        "size": 235126784,
        "sha256": "24523da6934427939499d4da7039d187bc46c4a1c911a42d0e7e237f8a6baeb0",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00016-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00017-of-00026.krm",
        "size": 235126784,
        "sha256": "a01f0ab73a0da836753ad80a78fe63a3f9cbd23f995273eaac022097f5b7eeca",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00017-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00018-of-00026.krm",
        "size": 251912192,
        "sha256": "d0d2239876d7c81de4c5114dab4e20e0cf1f78df9a747c9b922cc723edaeee03",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00018-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00019-of-00026.krm",
        "size": 243548160,
        "sha256": "f649a7d80f68b8929e4f1eae1273d12d15af911a998582f8e7d7af8b0eb09a25",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00019-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00020-of-00026.krm",
        "size": 235126784,
        "sha256": "0ddaf6b84555f6f37106116c7dc627b043a886afd681604242e762a6cee271fe",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00020-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00021-of-00026.krm",
        "size": 235126784,
        "sha256": "af09cc41aaed4b12312df1f61abfa69a669e1fa5ce45e7dc98743df05a49ffad",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00021-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00022-of-00026.krm",
        "size": 244327936,
        "sha256": "dce931c56b0091c99f28c1e91d43cefcea7efa374d7f41ac7457392e77cfb499",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00022-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00023-of-00026.krm",
        "size": 268435456,
        "sha256": "6aad4b4c6832266a6870677807f517c6e581443beb0de0299590d544d55e8c36",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00023-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00024-of-00026.krm",
        "size": 268435456,
        "sha256": "a1f58c17488fe2f8ce8a76db694339cc6ca443f316ce9f9cc6d3bc486795944e",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00024-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00025-of-00026.krm",
        "size": 268435456,
        "sha256": "1c93ec2ecf3dd8a41e1282aebfcef86b29ed499fbbcb65981791366d0fd13906",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00025-of-00026.krm"
      },
      {
        "path": "hdae/karume-umt5-xxl/xxl/text_encoder/model.i8-00026-of-00026.krm",
        "size": 43532288,
        "sha256": "f0f5366d059a4528511123233d6f2942c528b2def5fe0c1fdbe4f69fb6171dea",
        "url": "https://huggingface.co/hdae/karume-umt5-xxl/resolve/e8452300ee94d82f81f2d76ac7bbfd1d0dcd0b41/xxl/text_encoder/model.i8-00026-of-00026.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00001-of-00023.krm",
        "size": 779260,
        "sha256": "1c42a85ef15d4e5c38c957aee2a99c216fb8b70ddb4d66412969873bdfc855cc",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00001-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00002-of-00023.krm",
        "size": 24640,
        "sha256": "3457eb3a94e9b99a367e6216b177ae5064e0f10960581874f4a1676a67bc70a8",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00002-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00003-of-00023.krm",
        "size": 239861760,
        "sha256": "f286bd703f844bb086d40c11bfbf3161cd4505327b2fe109184f72838c087fe0",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00003-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00004-of-00023.krm",
        "size": 261820416,
        "sha256": "ba9ccb74cc4ba101fbf16fd3af2dbcad8e68aece1237ac07e44cc90fb156d1ba",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00004-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00005-of-00023.krm",
        "size": 263972864,
        "sha256": "30e6373417bd04ea0cd91e23a3a22f8782812a0390e36fe17c4d3dacd420d5f5",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00005-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00006-of-00023.krm",
        "size": 266082304,
        "sha256": "9c5a93a865a43283a1cabc9dac437a4c99acbdf58b4fdee58303bfab61d6b1ca",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00006-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00007-of-00023.krm",
        "size": 236601344,
        "sha256": "868f27299d566d2812b5880c136cc3ece59a5800ddcdb77e34bda7ddd761a22e",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00007-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00008-of-00023.krm",
        "size": 265043968,
        "sha256": "62667172145c399b6281abeea122e7d698aa70c3d1cd0104cf821cb0a7bf18ee",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00008-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00009-of-00023.krm",
        "size": 260698112,
        "sha256": "02565fc61fdc0c31161a057f7f6260d5241e178056a5d941bb22309d6698582a",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00009-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00010-of-00023.krm",
        "size": 250454016,
        "sha256": "cad16d72cd9a04b382a2215ca6e956c7bd8ff57dccd21d2cc8dee7caf2c2c94a",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00010-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00011-of-00023.krm",
        "size": 261820416,
        "sha256": "5c496ad7176e0399865e9df5910a30f5ef7a11d67be9bf7736b3ff672669fc41",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00011-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00012-of-00023.krm",
        "size": 263972864,
        "sha256": "d1ed0b81def7ef39b7e857f607fbf26dbeb610515bf6c09fcd405af09dd501c3",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00012-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00013-of-00023.krm",
        "size": 266082304,
        "sha256": "0c9cd711bf8ceb6bae0f160322648113047e86371d0dd8bd5547ecbff10c79ba",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00013-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00014-of-00023.krm",
        "size": 236601344,
        "sha256": "fb3532684456ada2b5b16127fad7e049e82ce0b9bbc531c9ef0791435c590253",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00014-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00015-of-00023.krm",
        "size": 265043968,
        "sha256": "4d88e71f91582029bda4230e80aa951d594ff7332180f5ca1ca06bebf2dd4e68",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00015-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00016-of-00023.krm",
        "size": 260698112,
        "sha256": "614d96c56d81b477c0d5b85d566aea762c6800e28d6af5449d811f2ea4222b28",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00016-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00017-of-00023.krm",
        "size": 250454016,
        "sha256": "d24c299b2bd2421226360b5daf4ed8b8561a2484e565cff431dab92c5824eb26",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00017-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00018-of-00023.krm",
        "size": 261820416,
        "sha256": "dbd4e8ebf8aba1c9db1f4e8318b44b5ee97cb7251d0c55e338264f8c6364204d",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00018-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00019-of-00023.krm",
        "size": 263972864,
        "sha256": "1670ca9dc6257cca43b87d4c669fc786b3fd7412b0da22d4eed5cf2201805c9c",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00019-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00020-of-00023.krm",
        "size": 266082304,
        "sha256": "86fceb225eb0f318c452ea3e6796b4fe05c2349dc06548d62d3ae955ae76b725",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00020-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00021-of-00023.krm",
        "size": 236601344,
        "sha256": "eea09567ba3683c110efd3103b928ddd56f0d0b838b8ab2f9fd51003a33b53ab",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00021-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00022-of-00023.krm",
        "size": 134493696,
        "sha256": "2d83b304a8fc66a306cd3cd58aefd078b91d7449c0731cc60502051a3ea1a88f",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00022-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/transformer/model.i8-00023-of-00023.krm",
        "size": 524728,
        "sha256": "10b9961c8ec6428816c91c1da285ddfff6220c73522c5a9e84a979370e53f213",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/transformer/model.i8-00023-of-00023.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_first/model.f16-00001-of-00007.krm",
        "size": 118075,
        "sha256": "33bb10c42e4ec82f1ed07a82efa492eb308e173fca9e07ede9da559db156bc18",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_first/model.f16-00001-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_first/model.f16-00002-of-00007.krm",
        "size": 132,
        "sha256": "ad011ce25f05a8c5032cdeac8391eb1621ce6cc73b47b39fabc33c8ae1261972",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_first/model.f16-00002-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_first/model.f16-00003-of-00007.krm",
        "size": 237763648,
        "sha256": "472adbd18baf88051cdfe37751992496a3edb26abead8d917742f273110f25a5",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_first/model.f16-00003-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_first/model.f16-00004-of-00007.krm",
        "size": 260034560,
        "sha256": "cfaec3bb51a6856568917a60440111a1e19dde7c0b812a7e2f39dc3be68879d7",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_first/model.f16-00004-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_first/model.f16-00005-of-00007.krm",
        "size": 245403648,
        "sha256": "438d38d5d1fe00c7182cfcfe627631985fc5e280d8bc307ef3596220f18fbe09",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_first/model.f16-00005-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_first/model.f16-00006-of-00007.krm",
        "size": 255420416,
        "sha256": "157dc44b3fb9bb4ccf9d940478c7ccbcf8d96f23c9ed6471b4e31ac533a7f74f",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_first/model.f16-00006-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_first/model.f16-00007-of-00007.krm",
        "size": 86411968,
        "sha256": "7a32e8b71855e2c6804a6f6f25886063707b29b7fc2521e9fa80a2906a89c933",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_first/model.f16-00007-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_next/model.f16-00001-of-00007.krm",
        "size": 121517,
        "sha256": "e093321534a7a8afd11e7a316f3d2ceb0d7c16eb6ad26f242e1c3bbd98647e4b",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_next/model.f16-00001-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_next/model.f16-00002-of-00007.krm",
        "size": 132,
        "sha256": "ad011ce25f05a8c5032cdeac8391eb1621ce6cc73b47b39fabc33c8ae1261972",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_next/model.f16-00002-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_next/model.f16-00003-of-00007.krm",
        "size": 237763648,
        "sha256": "472adbd18baf88051cdfe37751992496a3edb26abead8d917742f273110f25a5",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_next/model.f16-00003-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_next/model.f16-00004-of-00007.krm",
        "size": 260034560,
        "sha256": "cfaec3bb51a6856568917a60440111a1e19dde7c0b812a7e2f39dc3be68879d7",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_next/model.f16-00004-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_next/model.f16-00005-of-00007.krm",
        "size": 257994752,
        "sha256": "1efeb7795326430fe270cb1bf929d211111846067e22cf542589e17db0c12e80",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_next/model.f16-00005-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_next/model.f16-00006-of-00007.krm",
        "size": 268011520,
        "sha256": "9ace62db524d12e8003200c02d85eca7898607db7278bef5de9dd3371584413f",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_next/model.f16-00006-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_next/model.f16-00007-of-00007.krm",
        "size": 86411968,
        "sha256": "7a32e8b71855e2c6804a6f6f25886063707b29b7fc2521e9fa80a2906a89c933",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_next/model.f16-00007-of-00007.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_first_32/model.f16-00001-of-00002.krm",
        "size": 83341,
        "sha256": "59a2cf0a2f30e45e356ca21029f2f1b9af8b5f40a99bbdfbac62f5d7a054e1e2",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_first_32/model.f16-00001-of-00002.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_first_32/model.f16-00002-of-00002.krm",
        "size": 0,
        "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_first_32/model.f16-00002-of-00002.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_next_32/model.f16-00001-of-00002.krm",
        "size": 85620,
        "sha256": "0122af189b2a725f47d5f2a9f2084f2424a7e5a21ba99523c449b0a57827fe44",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_next_32/model.f16-00001-of-00002.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/vae_decoder_next_32/model.f16-00002-of-00002.krm",
        "size": 0,
        "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/vae_decoder_next_32/model.f16-00002-of-00002.krm"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/text_embeds/text_embeds.safetensors",
        "size": 5280288,
        "sha256": "685f5cbf63ae22f753b2656e0f4cf97f9193328ca80de574557b687a7a879529",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/text_embeds/text_embeds.safetensors"
      },
      {
        "path": "hdae/karume-wan2.2/ti2v-5b/umt5_tokenizer/tokenizer.json",
        "size": 8117546,
        "sha256": "b5fb3658351d08476388c16d9c54fb38235b3eabc11ad9582a2393b207df0df7",
        "url": "https://huggingface.co/hdae/karume-wan2.2/resolve/3e1eb7ff9528c07fd1d6468347e8a648f23191d5/ti2v-5b/umt5_tokenizer/tokenizer.json"
      }
    ],
    "size": 13017468316
  }
]
