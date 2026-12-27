/** Orbit of the HyBills mark: centre (200,140), rx 175, ry 52, tilted −12°. */
export const ORBIT = { cx: 200, cy: 140, rx: 175, ry: 52, tiltDeg: -12 };

export function planePose(p: number, dir: 1 | -1 = 1) {
  const th = (ORBIT.tiltDeg * Math.PI) / 180;
  const { rx, ry, cx, cy } = ORBIT;
  const a = -2 * Math.PI * p;
  const lx = rx * Math.cos(a),
    ly = ry * Math.sin(a);
  const x = cx + lx * Math.cos(th) - ly * Math.sin(th);
  const y = cy + lx * Math.sin(th) + ly * Math.cos(th);
  const dx0 = dir * rx * Math.sin(a),
    dy0 = -dir * ry * Math.cos(a);
  const dx = dx0 * Math.cos(th) - dy0 * Math.sin(th);
  const dy = dx0 * Math.sin(th) + dy0 * Math.cos(th);
  return { x, y, angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI, front: Math.sin(a) > 0.02 };
}
