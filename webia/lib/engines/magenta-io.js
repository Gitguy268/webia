// AudioWorklet for live Magenta RealTime: sends the microphone (48 kHz stereo, in 40 ms
// pieces) to the page and plays the music the page hands back from a small queue.
class MagentaIO extends AudioWorkletProcessor {
  constructor() {
    super()
    this.piece = new Float32Array(1920 * 2)
    this.filled = 0
    this.queue = [] // Float32Array pieces, interleaved stereo
    this.at = 0 // read position in queue[0]
    this.started = false
    this.late = 0
    this.port.onmessage = ({data}) => {
      if (data === 'reset') { this.queue = []; this.at = 0; this.started = false; return }
      this.queue.push(data)
    }
  }

  process(inputs, outputs) {
    const input = inputs[0]
    const out = outputs[0]
    const n = out[0].length
    // Microphone → page.
    if (input.length) {
      const l = input[0]
      const r = input[1] ?? input[0]
      for (let i = 0; i < l.length; i++) {
        this.piece[this.filled++] = l[i]
        this.piece[this.filled++] = r[i]
        if (this.filled === this.piece.length) {
          this.port.postMessage(this.piece, [this.piece.buffer])
          this.piece = new Float32Array(1920 * 2)
          this.filled = 0
        }
      }
    }
    // Page → speakers, after 200 ms is queued so small delays don't break the sound.
    const queued = this.queue.reduce((a, q) => a + q.length, 0) / 2 - this.at / 2
    if (!this.started && queued >= 9600) this.started = true
    for (let i = 0; i < n; i++) {
      let left = 0
      let right = 0
      if (this.started && this.queue.length) {
        const q = this.queue[0]
        left = q[this.at]
        right = q[this.at + 1]
        this.at += 2
        if (this.at >= q.length) { this.queue.shift(); this.at = 0 }
      } else if (this.started) {
        this.late++
        this.started = false // wait for the queue to refill
        this.port.postMessage({late: this.late})
      }
      out[0][i] = left
      if (out[1]) out[1][i] = right
    }
    return true
  }
}

registerProcessor('magenta-io', MagentaIO)
