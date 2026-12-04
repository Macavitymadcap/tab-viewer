import { describe, expect, it } from 'vite-plus/test';
import { readTabBytes, titleFromFileName, UNTITLED_TAB } from './tab-file.ts';
import { MAX_TAB_FILE_BYTES } from './validate.ts';

const encodeUtf8 = (text: string): Uint8Array => new TextEncoder().encode(text);

describe('readTabBytes', () => {
  it('returns the tidied text of a tab', () => {
    // Arrange
    const bytes = encodeUtf8('INTRO  \r\n|--5--|\r\n\r\n');

    // Act
    const result = readTabBytes(bytes);

    // Assert
    expect(result).toBe('INTRO\n|--5--|');
  });

  it('decodes Windows-1252 bytes', () => {
    // Arrange
    const bytes = new Uint8Array([0x43, 0x61, 0x66, 0xe9]);

    // Act
    const result = readTabBytes(bytes);

    // Assert
    expect(result).toBe('Café');
  });

  it('rejects bytes over the size limit as tooLarge', () => {
    // Arrange
    const bytes = new Uint8Array(MAX_TAB_FILE_BYTES + 1).fill(0x2d);

    // Act
    const act = () => readTabBytes(bytes);

    // Assert
    expect(act).toThrow(expect.objectContaining({ kind: 'tooLarge' }));
  });

  it('rejects binary bytes as binary', () => {
    // Arrange
    const bytes = new Uint8Array([0x50, 0x4b, 0x00, 0x03]);

    // Act
    const act = () => readTabBytes(bytes);

    // Assert
    expect(act).toThrow(expect.objectContaining({ kind: 'binary' }));
  });

  it('rejects no bytes as empty', () => {
    // Arrange
    const bytes = new Uint8Array();

    // Act
    const act = () => readTabBytes(bytes);

    // Assert
    expect(act).toThrow(expect.objectContaining({ kind: 'empty' }));
  });
});

describe('titleFromFileName', () => {
  it('removes the .txt extension and replaces hyphens with spaces', () => {
    // Arrange
    const fileName = 'Jingle-Bell-Rock.txt';

    // Act
    const result = titleFromFileName(fileName);

    // Assert
    expect(result).toBe('Jingle Bell Rock');
  });

  it('removes the extension in any letter case', () => {
    // Arrange
    const fileName = 'Bass Line.TXT';

    // Act
    const result = titleFromFileName(fileName);

    // Assert
    expect(result).toBe('Bass Line');
  });

  it('replaces underscores with spaces', () => {
    // Arrange
    const fileName = 'walking_bass_line.txt';

    // Act
    const result = titleFromFileName(fileName);

    // Assert
    expect(result).toBe('walking bass line');
  });

  it('collapses repeated separators and spaces into one space', () => {
    // Arrange
    const fileName = 'Rock--and__roll   song.txt';

    // Act
    const result = titleFromFileName(fileName);

    // Assert
    expect(result).toBe('Rock and roll song');
  });

  it('keeps an extension other than .txt', () => {
    // Arrange
    const fileName = 'riff.tab';

    // Act
    const result = titleFromFileName(fileName);

    // Assert
    expect(result).toBe('riff.tab');
  });

  it('removes only the final .txt', () => {
    // Arrange
    const fileName = 'notes.txt.txt';

    // Act
    const result = titleFromFileName(fileName);

    // Assert
    expect(result).toBe('notes.txt');
  });

  it('uses the untitled title for a name that is only an extension', () => {
    // Arrange
    const fileName = '.txt';

    // Act
    const result = titleFromFileName(fileName);

    // Assert
    expect(result).toBe(UNTITLED_TAB);
  });

  it('uses the untitled title for a name that is only separators', () => {
    // Arrange
    const fileName = '--_.txt';

    // Act
    const result = titleFromFileName(fileName);

    // Assert
    expect(result).toBe(UNTITLED_TAB);
  });
});
