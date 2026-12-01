import type { Photo } from '../../photos/types/photo.types'

export function getPhotoAngles(photo: Photo) {
  const azimuth = Math.atan2(photo.y, photo.x)
  const radius = Math.sqrt(photo.x * photo.x + photo.y * photo.y)
  const elevation = Math.min(1.15, Math.max(-0.05, (radius - 80) / 380 + 0.3))
    + Math.min(0.15, Math.max(-0.15, photo.z * 0.025))
  return { azimuth, elevation }
}
