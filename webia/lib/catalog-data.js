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
