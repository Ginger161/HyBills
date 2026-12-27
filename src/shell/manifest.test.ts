import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('web manifest', () => {
  const m = JSON.parse(
    readFileSync(resolve(__dirname, '../../public/manifest.webmanifest'), 'utf8'),
  );
  it('opens the app under the GitHub Pages path when launched from the home screen', () => {
    expect(m.start_url).toBe('/HyBills/');
    expect(m.scope).toBe('/HyBills/');
    expect(m.display).toBe('standalone');
    expect(m.background_color).toBe('#06100C');
  });
});
