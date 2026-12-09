// Live Magenta RealTime from the USB stick: webia-serve runs Music-M.rs next to the browser
// (fast enough to keep up, unlike the tab), the page streams the microphone to it over a
// WebSocket and plays the accompaniment it sends back. Use headphones, or the music it makes
// goes back into the microphone.

import * as native from './native.js'

/**
 * @param {{model: object, quant?: string, prompt?: string, role?: string, guidance?: object,
 *   say: (text: string) => void}} options
 * @returns {Promise<{update: (cfg: object) => void, stop: () => Promise<void>}>}
 */
export async function startLive({model, quant = model.quant ?? 'q4', prompt = '', role = '', guidance = {}, say}) {
  if (model.store?.kind !== 'stick') throw new Error('Live music needs the model on the USB stick, started with webia-serve.')
  await native.load({key: `music-m:${model.id}:${quant}`, engine: 'music-m', path: `${model.id}/${quant}/config.json`, say})
  say('Asking for the microphone')
  const mic = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 2}})
  const ctx = new AudioContext({sampleRate: 48000, latencyHint: 'interactive'})
  await ctx.audioWorklet.addModule(new URL('./magenta-io.js', import.meta.url))
  const io = new AudioWorkletNode(ctx, 'magenta-io', {numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2]})
  ctx.createMediaStreamSource(mic).connect(io)
  io.connect(ctx.destination)

  const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/engine/v1/music/live`)
  ws.binaryType = 'arraybuffer'
  const settings = (g) => ({cfg_musiccoca: g.style ?? 1.4, cfg_audio: g.audio ?? 0.6, cfg_role: g.role ?? 3.6})
  let late = 0
  let received = 0
  let stopped = false
  await new Promise((resolve, reject) => {
    ws.onerror = () => reject(new Error('Could not reach Music-M.rs through webia-serve.'))
    ws.onmessage = ({data}) => {
      if (data instanceof ArrayBuffer) {
        // Magenta's output gain is 0.5.
        const pcm = new Float32Array(data)
        for (let i = 0; i < pcm.length; i++) pcm[i] *= 0.5
        received++
        io.port.postMessage(pcm, [pcm.buffer])
        return
      }
      const m = JSON.parse(data)
      if (m.type === 'ready') {
        ws.send(JSON.stringify({type: 'config', prompt: prompt ? [prompt] : [], role, settings: settings(guidance)}))
        ws.send(JSON.stringify({type: 'start'}))
        resolve()
      } else if (m.type === 'stats') {
        say(`Playing live on ${m.ms_per_frame < 40 ? 'time' : 'a computer that is too slow'} (${m.ms_per_frame.toFixed(0)} ms per 40 ms)${late ? `, ${late} gaps` : ''}. Use headphones.`)
      } else if (m.type === 'error') say(m.message)
    }
    ws.onclose = () => { if (!stopped) say('Live music stopped: the connection closed.') }
  })
  io.port.onmessage = ({data}) => {
    if (data instanceof Float32Array) { if (ws.readyState === WebSocket.OPEN) ws.send(data.buffer) } else if (data.late) late = data.late
  }
  say('Playing live. Use headphones.')
  return {
    /** For tests: 40 ms pieces received from the engine, and gaps in playback. */
    counts: () => ({received, late}),
    update(cfg) {
      if (ws.readyState !== WebSocket.OPEN) return
      const msg = {type: 'config'}
      if ('prompt' in cfg) msg.prompt = cfg.prompt ? [cfg.prompt] : []
      if ('role' in cfg) msg.role = cfg.role
      if (cfg.guidance) msg.settings = settings(cfg.guidance)
      ws.send(JSON.stringify(msg))
    },
    async stop() {
      stopped = true
      if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({type: 'stop'}))
      ws.close()
      for (const t of mic.getTracks()) t.stop()
      await ctx.close()
      // Give the GPU memory back; the next start reloads the model (a few seconds).
      await native.unload()
    },
  }
}
