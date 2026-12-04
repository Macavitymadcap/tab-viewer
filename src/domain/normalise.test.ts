import { describe, expect, it } from 'vite-plus/test';
import { expandTabs, normaliseLineEndings, normaliseTab } from './normalise.ts';

describe('normaliseLineEndings', () => {
  it('replaces Windows line endings with \\n', () => {
    // Arrange
    const text = 'E|--|\r\nA|--|';

    // Act
    const result = normaliseLineEndings(text);

    // Assert
    expect(result).toBe('E|--|\nA|--|');
  });

  it('replaces old Mac line endings with \\n', () => {
    // Arrange
    const text = 'E|--|\rA|--|';

    // Act
    const result = normaliseLineEndings(text);

    // Assert
    expect(result).toBe('E|--|\nA|--|');
  });

  it('keeps \\n line endings as they are', () => {
    // Arrange
    const text = 'E|--|\nA|--|';

    // Act
    const result = normaliseLineEndings(text);

    // Assert
    expect(result).toBe('E|--|\nA|--|');
  });

  it('keeps each blank line from consecutive Windows line endings', () => {
    // Arrange
    const text = 'INTRO\r\n\r\nVERSE';

    // Act
    const result = normaliseLineEndings(text);

    // Assert
    expect(result).toBe('INTRO\n\nVERSE');
  });
});

describe('expandTabs', () => {
  it('expands a tab at the start of a line to a full 8-column tab stop', () => {
    // Arrange
    const line = '\tx';

    // Act
    const result = expandTabs(line);

    // Assert
    expect(result).toBe(`${' '.repeat(8)}x`);
  });

  it('expands a tab only up to the next tab stop', () => {
    // Arrange
    const line = 'abc\tx';

    // Act
    const result = expandTabs(line);

    // Assert
    expect(result).toBe(`abc${' '.repeat(5)}x`);
  });

  it('expands a tab just before a tab stop to one space', () => {
    // Arrange
    const line = 'abcdefg\tx';

    // Act
    const result = expandTabs(line);

    // Assert
    expect(result).toBe('abcdefg x');
  });

  it('expands a tab exactly on a tab stop to a full tab stop', () => {
    // Arrange
    const line = 'abcdefgh\tx';

    // Act
    const result = expandTabs(line);

    // Assert
    expect(result).toBe(`abcdefgh${' '.repeat(8)}x`);
  });

  it('expands consecutive tabs to consecutive tab stops', () => {
    // Arrange
    const line = 'a\t\tx';

    // Act
    const result = expandTabs(line);

    // Assert
    expect(result).toBe(`a${' '.repeat(15)}x`);
  });

  it('uses a custom tab stop width', () => {
    // Arrange
    const line = 'a\tx';

    // Act
    const result = expandTabs(line, 4);

    // Assert
    expect(result).toBe('a   x');
  });

  it('counts a character outside the Basic Multilingual Plane as one column', () => {
    // Arrange
    const line = '\u{1d11e}\tx';

    // Act
    const result = expandTabs(line);

    // Assert
    expect(result).toBe(`\u{1d11e}${' '.repeat(7)}x`);
  });

  it('keeps a line without tabs as it is', () => {
    // Arrange
    const line = '|--5--7--|';

    // Act
    const result = expandTabs(line);

    // Assert
    expect(result).toBe('|--5--7--|');
  });

  it('keeps an empty line empty', () => {
    // Arrange
    const line = '';

    // Act
    const result = expandTabs(line);

    // Assert
    expect(result).toBe('');
  });
});

describe('normaliseTab', () => {
  it('replaces Windows line endings', () => {
    // Arrange
    const text = 'G|--|\r\nD|--|';

    // Act
    const result = normaliseTab(text);

    // Assert
    expect(result).toBe('G|--|\nD|--|');
  });

  it('expands tab characters', () => {
    // Arrange
    const text = 'INTRO\tx3';

    // Act
    const result = normaliseTab(text);

    // Assert
    expect(result).toBe(`INTRO${' '.repeat(3)}x3`);
  });

  it('removes spaces at the end of each line', () => {
    // Arrange
    const text = 'INTRO   \n|--|  ';

    // Act
    const result = normaliseTab(text);

    // Assert
    expect(result).toBe('INTRO\n|--|');
  });

  it('removes a tab at the end of a line', () => {
    // Arrange
    const text = 'INTRO\t';

    // Act
    const result = normaliseTab(text);

    // Assert
    expect(result).toBe('INTRO');
  });

  it('removes blank lines at the end', () => {
    // Arrange
    const text = '|--|\n\n \n\n';

    // Act
    const result = normaliseTab(text);

    // Assert
    expect(result).toBe('|--|');
  });

  it('keeps blank lines at the start and in the middle', () => {
    // Arrange
    const text = '\nINTRO\n\n|--|';

    // Act
    const result = normaliseTab(text);

    // Assert
    expect(result).toBe('\nINTRO\n\n|--|');
  });

  it('keeps leading spaces that align a line', () => {
    // Arrange
    const text = '        ssss\n|--------|';

    // Act
    const result = normaliseTab(text);

    // Assert
    expect(result).toBe('        ssss\n|--------|');
  });

  it('returns an empty string for whitespace only', () => {
    // Arrange
    const text = ' \r\n\t\n';

    // Act
    const result = normaliseTab(text);

    // Assert
    expect(result).toBe('');
  });
});
