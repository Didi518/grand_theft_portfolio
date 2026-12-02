// Scroll-controlled, frame-aligned seeking. Coalesce input at the display refresh
// rate; never queue obsolete seeks. Keep the latest request across source changes.
const FPS = 24
export function createVideoScrubber(container) {
  let progress = 0, video, frame = -1, raf = 0, destroyed = false, callback = null
  const schedule = () => {
    if (!destroyed && !raf) raf = requestAnimationFrame(() => { raf = 0; seek() })
  }
  const onReady = () => { frame = -1; schedule() }
  const onError = () => { if (video) video.dataset.failed = '' }
  const onSeeked = () => schedule()
  function watchFrames(bound) {
    if (!bound.requestVideoFrameCallback) return
    callback = bound.requestVideoFrameCallback((now, metadata) => {
      if (destroyed || video !== bound) return
      bound.dataset.presentedTime = String(metadata.mediaTime)
      bound.dataset.presentedFrames = String(metadata.presentedFrames)
      bound.dataset.presentedAt = String(now)
      watchFrames(bound)
    })
  }
  function detach() {
    if (!video) return
    if (callback !== null) video.cancelVideoFrameCallback?.(callback)
    callback = null
    video.removeEventListener('loadedmetadata', onReady)
    video.removeEventListener('loadeddata', schedule)
    video.removeEventListener('seeked', onSeeked)
    video.removeEventListener('error', onError)
  }
  function bind() {
    const next = container.querySelector('video')
    if (next === video) return
    detach()
    video = next
    frame = -1
    if (!video) return
    video.pause()
    video.addEventListener('loadedmetadata', onReady)
    video.addEventListener('loadeddata', schedule)
    video.addEventListener('seeked', onSeeked)
    video.addEventListener('error', onError)
    watchFrames(video)
    if (video.error) onError()
  }
  function seek() {
    bind()
    if (!video || video.error || !Number.isFinite(video.duration) || video.duration <= 0) return
    const last = Math.max(0, Math.ceil(video.duration * FPS - .02) - 1)
    const target = Math.round(progress * last)
    // Store the target separately from currentTime / the frame actually presented.
    video.dataset.targetFrame = String(target)
    if (video.seeking || target === frame) return
    const time = Math.min(target / FPS, Math.max(0, video.duration - .001))
    try {
      if (Math.abs(video.currentTime - time) > .001) video.currentTime = time
      frame = target
    } catch { /* metadata/seek not ready yet; next readiness or scroll retries */ }
  }
  const observer = new MutationObserver(() => { bind(); schedule() })
  observer.observe(container, { childList: true, subtree: true })
  bind()
  schedule()
  return {
    set(value) {
      if (!Number.isFinite(value)) return
      progress = Math.min(1, Math.max(0, value))
      schedule()
    },
    destroy() { destroyed = true; cancelAnimationFrame(raf); observer.disconnect(); detach() },
  }
}
