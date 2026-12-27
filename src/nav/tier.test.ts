import { tierFor } from './tier';
it('picks the layout tier by width', () => {
  expect(tierFor(599)).toBe('phone');
  expect(tierFor(600)).toBe('tablet');
  expect(tierFor(1279)).toBe('tablet');
  expect(tierFor(1280)).toBe('desktop');
});
