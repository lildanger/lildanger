/** Hero 3D 只在有指针和足够宽度的桌面设备启用。 */
export function canRun3D(): boolean {
  if (typeof window === "undefined") return false;
  if (window.innerWidth < 900) return false;
  if (window.matchMedia("(pointer: coarse)").matches) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
