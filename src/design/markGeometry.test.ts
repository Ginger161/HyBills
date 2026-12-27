import { planePose } from './markGeometry';

describe('planePose', () => {
  it('rests at the right end of the tilted orbit', () => {
    const p = planePose(0);
    expect(p.x).toBeCloseTo(371.2, 0);
    expect(p.y).toBeCloseTo(103.6, 0);
  });
  it('heads up the ring at rest, along the tangent', () => {
    expect(planePose(0).angleDeg).toBeCloseTo(-102, 0);
  });
  it('passes behind the H on the upper half and in front on the lower half', () => {
    expect(planePose(0.25).front).toBe(false);
    expect(planePose(0.75).front).toBe(true);
  });
});
