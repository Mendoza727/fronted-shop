/** Deterministic “hero” gradient per product id for card thumbnails (no images in API). */
export function productCardGradient(id: string): string {
  let h = 0
  for (let i = 0; i < id.length; i++) {
    h = id.charCodeAt(i) + ((h << 5) - h)
  }
  const hue = Math.abs(h) % 360
  const hue2 = (hue + 48) % 360
  return `linear-gradient(135deg, hsl(${hue} 42% 38%), hsl(${hue2} 48% 24%))`
}
