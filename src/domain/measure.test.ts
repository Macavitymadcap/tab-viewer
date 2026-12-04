import { describe, expect, it } from 'vite-plus/test';
import { longestLineLength } from './measure.ts';

describe('longestLineLength', () => {
  it('returns the length of a single line', () => {
    // Arrange
    const text = '|--5--|';

    // Act
    const result = longestLineLength(text);

    // Assert
    expect(result).toBe(7);
  });

  it('returns the length of the longest of several lines', () => {
    // Arrange
    const text = 'INTRO\n|--------|--------|\n|--|';

    // Act
    const result = longestLineLength(text);

    // Assert
    expect(result).toBe(19);
  });

  it('finds the longest line when it is the last line', () => {
    // Arrange
    const text = 'a\nbb\nccc';

    // Act
    const result = longestLineLength(text);

    // Assert
    expect(result).toBe(3);
  });

  it('returns 0 for empty text', () => {
    // Arrange
    const text = '';

    // Act
    const result = longestLineLength(text);

    // Assert
    expect(result).toBe(0);
  });

  it('returns 0 for blank lines only', () => {
    // Arrange
    const text = '\n\n';

    // Act
    const result = longestLineLength(text);

    // Assert
    expect(result).toBe(0);
  });

  it('counts a character outside the Basic Multilingual Plane as one', () => {
    // Arrange
    const text = '\u{1d11e}ab';

    // Act
    const result = longestLineLength(text);

    // Assert
    expect(result).toBe(3);
  });
});
