import { describe, expect, it } from 'vite-plus/test';
import {
  assertTabFileSize,
  assertTabText,
  MAX_TAB_FILE_BYTES,
  TabFileError,
  tabFileErrorMessages,
} from './validate.ts';

describe('TabFileError', () => {
  it('keeps the kind of error', () => {
    // Arrange
    const kind = 'binary';

    // Act
    const error = new TabFileError(kind);

    // Assert
    expect(error.kind).toBe('binary');
  });

  it('uses the user-facing message for its kind', () => {
    // Arrange
    const kind = 'tooLarge';

    // Act
    const error = new TabFileError(kind);

    // Assert
    expect(error.message).toBe(tabFileErrorMessages.tooLarge);
  });

  it('is named TabFileError', () => {
    // Arrange
    const kind = 'empty';

    // Act
    const error = new TabFileError(kind);

    // Assert
    expect(error.name).toBe('TabFileError');
  });

  it('is an Error', () => {
    // Arrange
    const kind = 'unreadable';

    // Act
    const error = new TabFileError(kind);

    // Assert
    expect(error).toBeInstanceOf(Error);
  });
});

describe('tabFileErrorMessages', () => {
  it('has a non-empty message for every kind', () => {
    // Arrange
    const kinds = ['empty', 'tooLarge', 'binary', 'unreadable'] as const;

    // Act
    const messages = kinds.map((kind) => tabFileErrorMessages[kind]);

    // Assert
    expect(messages.every((message) => message.length > 0)).toBe(true);
  });
});

describe('assertTabFileSize', () => {
  it('allows a file exactly at the size limit', () => {
    // Arrange
    const size = MAX_TAB_FILE_BYTES;

    // Act
    const act = () => assertTabFileSize(size);

    // Assert
    expect(act).not.toThrow();
  });

  it('allows an empty file, which the text check rejects later', () => {
    // Arrange
    const size = 0;

    // Act
    const act = () => assertTabFileSize(size);

    // Assert
    expect(act).not.toThrow();
  });

  it('rejects a file one byte over the size limit as tooLarge', () => {
    // Arrange
    const size = MAX_TAB_FILE_BYTES + 1;

    // Act
    const act = () => assertTabFileSize(size);

    // Assert
    expect(act).toThrow(expect.objectContaining({ kind: 'tooLarge' }));
  });
});

describe('assertTabText', () => {
  it('allows ordinary tab text', () => {
    // Arrange
    const text = 'INTRO\n|--5--7--|';

    // Act
    const act = () => assertTabText(text);

    // Assert
    expect(act).not.toThrow();
  });

  it('rejects text with a NUL character as binary', () => {
    // Arrange
    const text = 'PK\0\u0003';

    // Act
    const act = () => assertTabText(text);

    // Assert
    expect(act).toThrow(expect.objectContaining({ kind: 'binary' }));
  });

  it('rejects an empty string as empty', () => {
    // Arrange
    const text = '';

    // Act
    const act = () => assertTabText(text);

    // Assert
    expect(act).toThrow(expect.objectContaining({ kind: 'empty' }));
  });

  it('rejects whitespace only as empty', () => {
    // Arrange
    const text = ' \r\n\t ';

    // Act
    const act = () => assertTabText(text);

    // Assert
    expect(act).toThrow(expect.objectContaining({ kind: 'empty' }));
  });

  it('reports binary before empty when the text is only NUL characters', () => {
    // Arrange
    const text = '\0\0';

    // Act
    const act = () => assertTabText(text);

    // Assert
    expect(act).toThrow(expect.objectContaining({ kind: 'binary' }));
  });
});
