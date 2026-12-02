import hosted from '../assets/hosted-media.json'

// All source URLs originate in hosted-media.json. Keep the source frame rate and use
// frequent keyframes for seeking. Portrait uses Cloudinary's subject-aware crop.
function backdropMedia(source, portrait) {
  const crop = portrait ? 'c_fill,g_auto,w_720,h_1280' : 'c_limit,w_1280,h_720'
  const video = source.replace('/video/upload/', `/video/upload/${crop}/ac_none,ki_0.125/`)
  const poster = source.replace('/video/upload/', `/video/upload/so_0/${crop}/`).replace(/\.mp4(?=\?|$)/, '.jpg')
  return { video, poster, source }
}

export const servicesMedia = (portrait) => backdropMedia(hosted.services.video, portrait)
export const cityMedia = (portrait) => backdropMedia(hosted.city.video, portrait)
