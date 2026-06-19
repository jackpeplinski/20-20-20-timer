// Audio for the rest phase.
// - startRestTone / stopRestTone play an ocean-waves mp3 during the 20-second rest.
// - playChime plays a short bell tone when the rest ends.
// - setVolume controls both the audio element and the chime gain.

let audio: HTMLAudioElement | null = null
let audioContext: AudioContext | null = null
let currentVolume = 0.75

function getContext(): AudioContext {
  if (!audioContext) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    audioContext = new Ctor()
  }
  return audioContext
}

function getAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio(`${import.meta.env.BASE_URL}ocean-waves.mp3`)
    audio.preload = 'none'
    audio.loop = true
  }
  return audio
}

export function setVolume(v: number): void {
  currentVolume = Math.max(0, Math.min(1, v))
  if (audio) audio.volume = currentVolume
}

export function setMuted(muted: boolean): void {
  if (audio) audio.muted = muted
}

export function startRestTone(): void {
  const el = getAudio()
  el.volume = currentVolume
  if (!el.paused) return
  el.currentTime = 0
  void el.play().catch(() => {
    // Autoplay may be blocked in some contexts; silently ignore.
  })
}

export function stopRestTone(): void {
  if (!audio) return
  audio.pause()
  audio.currentTime = 0
}

export function pauseRestTone(): void {
  if (!audio) return
  audio.pause()
}

export function resumeRestTone(): void {
  if (!audio) return
  audio.volume = currentVolume
  void audio.play().catch(() => {})
}

// Two slightly detuned sine oscillators with an exponential decay envelope —
// gives a soft, bell-like tone instead of a harsh beep.
export function playChime(): void {
  const ctx = getContext()
  const now = ctx.currentTime
  const gain = ctx.createGain()
  gain.connect(ctx.destination)
  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(currentVolume * 0.25, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6)

  for (const freq of [880, 1318.5]) {
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = freq
    osc.connect(gain)
    osc.start(now)
    osc.stop(now + 1.7)
  }
}
