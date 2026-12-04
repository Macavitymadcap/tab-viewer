import { afterEach, describe, expect, it } from 'vite-plus/test';
import { FALLBACK_CHAR_WIDTH_RATIO, measureCharWidthRatio } from './char-width.ts';

describe('measureCharWidthRatio', () => {
  let host: HTMLElement;

  afterEach(() => {
    host.remove();
  });

  it('measures a ratio in the usual range for a monospace font', () => {
    // Arrange
    host = document.createElement('div');
    document.body.append(host);

    // Act
    const result = measureCharWidthRatio(host);

    // Assert
    expect(result).toBeGreaterThan(0.4);
    expect(result).toBeLessThan(0.8);
  });

  it('removes the hidden probe after measuring', () => {
    // Arrange
    host = document.createElement('div');
    document.body.append(host);

    // Act
    measureCharWidthRatio(host);

    // Assert
    expect(host.childElementCount).toBe(0);
  });

  it('uses the fallback ratio when the host is not rendered', () => {
    // Arrange
    host = document.createElement('div');
    host.style.display = 'none';
    document.body.append(host);

    // Act
    const result = measureCharWidthRatio(host);

    // Assert
    expect(result).toBe(FALLBACK_CHAR_WIDTH_RATIO);
  });
});
