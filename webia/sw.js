// Only used when Webia is hosted on a plain web server (not from the USB
// stick, where webia-serve sends these headers itself). It adds the two
// headers that make the page cross-origin isolated, which lets llama.cpp use
// several CPU threads and lets speech models decode audio.
const ISOLATION = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'Cross-Origin-Resource-Policy': 'same-origin',
}

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (new URL(request.url).origin !== self.location.origin) return // models from Hugging Face etc. go straight to the network
  if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') return
  event.respondWith(
    fetch(request).then((response) => {
      if (!response || response.status === 0 || response.type === 'opaque') return response
      const headers = new Headers(response.headers)
      for (const [k, v] of Object.entries(ISOLATION)) headers.set(k, v)
      return new Response(response.body, {status: response.status, statusText: response.statusText, headers})
    }),
  )
})
