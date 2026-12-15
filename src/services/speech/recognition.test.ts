// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { canAskOnDevice } from './recognition';

describe('canAskOnDevice', () => {
  it('skips desktop Linux, where Chromium crashes on the question', () => {
    expect(
      canAskOnDevice(
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
      ),
    ).toBe(false);
  });

  it('skips Linux even when the user agent string claims Windows', () => {
    expect(
      canAskOnDevice(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
        'Linux x86_64',
      ),
    ).toBe(false);
  });

  it('still asks on Windows, macOS and Android', () => {
    expect(
      canAskOnDevice(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36 Edg/141.0.0.0',
      ),
    ).toBe(true);
    expect(
      canAskOnDevice(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
      ),
    ).toBe(true);
    expect(
      canAskOnDevice(
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36',
      ),
    ).toBe(true);
  });
});
