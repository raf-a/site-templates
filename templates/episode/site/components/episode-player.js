// Ghost's audio card (MIT).
const RATES = [
  [0.75, "0.7×"],
  [1, "1×"],
  [1.25, "1.2×"],
  [1.75, "1.7×"],
  [2, "2×"],
]
const time = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`

customElements.define(
  "episode-player",
  class extends HTMLElement {
    connectedCallback() {
      const find = (name) => this.querySelector(`.kg-audio-${name}`)
      const frame = find("player-container")
      const audio = this.querySelector("audio")
      const [play, pause, seek, rate, mute, unmute, volume, current, duration] = ["play-icon", "pause-icon", "seek-slider", "playback-rate", "unmute-icon", "mute-icon", "volume-slider", "current-time", "duration"].map(find)
      let raf
      let speed = 1

      const swap = (hide, show) => {
        const focused = document.activeElement === hide
        hide.classList.add("kg-audio-hide")
        show.classList.remove("kg-audio-hide")
        if (focused) show.focus()
      }
      const showSeek = () => {
        current.textContent = time(seek.value)
        frame.style.setProperty("--seek-before-width", `${(seek.value / seek.max) * 100}%`)
      }
      const progress = () => {
        seek.value = Math.floor(audio.currentTime)
        showSeek()
      }
      const whilePlaying = () => {
        progress()
        raf = requestAnimationFrame(whilePlaying)
      }
      const known = () => {
        if (!Number.isFinite(audio.duration)) return
        duration.textContent = time(audio.duration)
        seek.max = Math.floor(audio.duration)
      }
      if (audio.readyState > 0) known()
      audio.addEventListener("loadedmetadata", known)

      play.addEventListener("click", () => audio.play())
      pause.addEventListener("click", () => audio.pause())
      audio.addEventListener("play", () => {
        swap(play, pause)
        cancelAnimationFrame(raf)
        raf = requestAnimationFrame(whilePlaying)
      })
      const stopped = () => {
        cancelAnimationFrame(raf)
        progress()
        swap(pause, play)
      }
      audio.addEventListener("pause", stopped)
      audio.addEventListener("ended", stopped)

      mute.addEventListener("click", () => {
        swap(mute, unmute)
        audio.muted = true
      })
      unmute.addEventListener("click", () => {
        swap(unmute, mute)
        audio.muted = false
      })
      rate.addEventListener("click", () => {
        speed = (speed + 1) % RATES.length
        audio.playbackRate = RATES[speed][0]
        rate.textContent = RATES[speed][1]
      })
      seek.addEventListener("input", () => {
        cancelAnimationFrame(raf)
        showSeek()
      })
      seek.addEventListener("change", () => {
        audio.currentTime = seek.value
        if (!audio.paused) raf = requestAnimationFrame(whilePlaying)
      })
      volume.addEventListener("input", () => {
        audio.volume = volume.value / 100
        frame.style.setProperty("--volume-before-width", `${volume.value}%`)
      })
    }
  },
)
