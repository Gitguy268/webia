// MusicGen's WASM decoder can occupy the event loop for the whole clip.
// Run it off the page so Stop can release the model even mid-decode.
import {StickStore} from '../library.js'
import {generateMusic} from './music.js'

self.onmessage = async ({data}) => {
  const {model, prompt, backend} = data
  try {
    model.store = model.store === 'stick' ? new StickStore() : {
      response: (_, path) => new Response(model.files.find(f => f.path === path).file),
    }
    const audio = await generateMusic({model, prompt, backend, onStatus: status => postMessage({status})})
    postMessage({audio})
  } catch (error) {
    postMessage({error: error.message})
  }
}
