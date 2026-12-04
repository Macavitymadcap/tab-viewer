import { describe, expect, it } from 'vite-plus/test';
import { decodeTabBytes } from './decode.ts';

const encodeUtf8 = (text: string): Uint8Array => new TextEncoder().encode(text);

describe('decodeTabBytes', () => {
  it('decodes ASCII text', () => {
    // Arrange
    const bytes = encodeUtf8('|--5--7--|');

    // Act
    const result = decodeTabBytes(bytes);

    // Assert
    expect(result).toBe('|--5--7--|');
  });

  it('decodes UTF-8 text with non-ASCII characters', () => {
    // Arrange
    const bytes = encodeUtf8('Tabbed by: Zoë ♪');

    // Act
    const result = decodeTabBytes(bytes);

    // Assert
    expect(result).toBe('Tabbed by: Zoë ♪');
  });

  it('drops a UTF-8 byte order mark', () => {
    // Arrange
    const bytes = new Uint8Array([0xef, 0xbb, 0xbf, ...encodeUtf8('INTRO')]);

    // Act
    const result = decodeTabBytes(bytes);

    // Assert
    expect(result).toBe('INTRO');
  });

  it('falls back to Windows-1252 when the bytes are not valid UTF-8', () => {
    // Arrange
    const curlyQuotesAndAccent = new Uint8Array([0x93, 0x52, 0x6f, 0x63, 0x6b, 0x94, 0x20, 0xe9]);

    // Act
    const result = decodeTabBytes(curlyQuotesAndAccent);

    // Assert
    expect(result).toBe('“Rock” é');
  });

  it('decodes no bytes as an empty string', () => {
    // Arrange
    const bytes = new Uint8Array();

    // Act
    const result = decodeTabBytes(bytes);

    // Assert
    expect(result).toBe('');
  });
});
