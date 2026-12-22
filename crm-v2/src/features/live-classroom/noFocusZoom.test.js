import { holdNoFocusZoom, isAppleTouch, withMaximumScale } from './noFocusZoom.js';

const IPHONE = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1', maxTouchPoints: 5 };
const IPAD = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15', maxTouchPoints: 5 };
const MAC = { ...IPAD, maxTouchPoints: 0 };
const ANDROID = { userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36', maxTouchPoints: 5 };

function page(content = 'width=device-width, initial-scale=1.0') {
  document.head.innerHTML = `<meta name="viewport" content="${content}">`;
  return document.querySelector('meta[name="viewport"]');
}

describe('noFocusZoom', () => {
  it('knows iPhone and iPad, not a Mac or Android', () => {
    expect(isAppleTouch(IPHONE)).toBe(true);
    expect(isAppleTouch(IPAD)).toBe(true);
    expect(isAppleTouch(MAC)).toBe(false);
    expect(isAppleTouch(ANDROID)).toBe(false);
  });

  it('adds maximum-scale=1 once', () => {
    expect(withMaximumScale('width=device-width, initial-scale=1.0')).toBe('width=device-width, initial-scale=1.0, maximum-scale=1');
    expect(withMaximumScale('width=device-width,maximum-scale=5')).toBe('width=device-width, maximum-scale=1');
  });

  it('holds the viewport on an iPhone while the room is open and restores it', () => {
    const meta = page();
    const undo = holdNoFocusZoom(document, IPHONE);
    expect(meta.getAttribute('content')).toBe('width=device-width, initial-scale=1.0, maximum-scale=1');
    undo();
    expect(meta.getAttribute('content')).toBe('width=device-width, initial-scale=1.0');
  });

  it('leaves Android and desktop alone', () => {
    const meta = page();
    holdNoFocusZoom(document, ANDROID);
    holdNoFocusZoom(document, MAC);
    expect(meta.getAttribute('content')).toBe('width=device-width, initial-scale=1.0');
  });
});
