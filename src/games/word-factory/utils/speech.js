// Voz en castellano (Web Speech API). Si el navegador no tiene voz, el juego
// se sigue pudiendo jugar mirando los dibujos.

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
const SPANISH = ['es-AR', 'es-419', 'es-US', 'es-MX', 'es-ES', 'es']

let voices = []
const refreshVoices = () => {
  voices = synth ? synth.getVoices() : []
}
if (synth) {
  refreshVoices()
  if (synth.addEventListener) synth.addEventListener('voiceschanged', refreshVoices)
  else synth.onvoiceschanged = refreshVoices
}

function pickSpanishVoice() {
  if (!voices.length) refreshVoices()
  for (const code of SPANISH) {
    const found = voices.filter((v) => (v.lang || '').replace('_', '-').toLowerCase().startsWith(code.toLowerCase()))
    if (found.length) return found.find((v) => /natural|neural|online|google/i.test(v.name)) || found[0]
  }
  return null
}

export const canSpeak = !!synth

/**
 * Lee uno o varios textos en orden. Se pasan en minúscula: en mayúscula algunas
 * voces deletrean ("PE" → "pe e").
 */
export function speak(parts, { rate = 0.9 } = {}) {
  if (!synth) return
  synth.cancel()
  const voice = pickSpanishVoice()
  for (const part of [].concat(parts)) {
    if (!part) continue
    const u = new SpeechSynthesisUtterance(String(part).toLowerCase())
    if (voice) u.voice = voice
    u.lang = voice?.lang || 'es-AR'
    u.rate = rate
    synth.speak(u)
  }
}

export const speakSlow = (parts) => speak(parts, { rate: 0.6 })

export const stopSpeaking = () => synth?.cancel()

const PRAISE = ['¡Muy bien!', '¡Genial!', '¡Excelente!', '¡Bárbaro!', '¡Súper!', '¡Lo lograste!']
export const randomPraise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)]
