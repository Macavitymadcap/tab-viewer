/** The ways a file can fail to open as a tab. */
export type TabFileErrorKind = 'empty' | 'tooLarge' | 'binary' | 'unreadable';

/** The largest file, in bytes, that the app will open. Text tabs are a few kilobytes. */
export const MAX_TAB_FILE_BYTES = 1_000_000;

/** The message shown to the user for each kind of error. */
export const tabFileErrorMessages: Readonly<Record<TabFileErrorKind, string>> = {
  empty: 'This file is empty.',
  tooLarge: 'This file is too large to be a text tab.',
  binary: 'This file does not look like a text tab.',
  unreadable: 'Cannot read this file. Try again.',
};

/** An error for a file that cannot be shown as a tab. Its message is ready to show to the user. */
export class TabFileError extends Error {
  /** Which rule the file broke. */
  readonly kind: TabFileErrorKind;

  /**
   * Creates an error for one kind of problem, with the matching user-facing message.
   *
   * @param kind - Which rule the file broke.
   */
  constructor(kind: TabFileErrorKind) {
    super(tabFileErrorMessages[kind]);
    this.name = 'TabFileError';
    this.kind = kind;
  }
}

/**
 * Makes sure that a file is small enough to be a text tab, before the app reads it.
 *
 * @param sizeInBytes - The size of the file.
 * @throws {TabFileError} With kind `tooLarge` if the file is larger than {@link MAX_TAB_FILE_BYTES}.
 */
export const assertTabFileSize = (sizeInBytes: number): void => {
  if (sizeInBytes > MAX_TAB_FILE_BYTES) {
    throw new TabFileError('tooLarge');
  }
};

/**
 * Makes sure that decoded text looks like a text tab: not binary data and not empty.
 *
 * @param text - The decoded text of the file.
 * @throws {TabFileError} With kind `binary` if the text contains a NUL character, which text files never do.
 * @throws {TabFileError} With kind `empty` if the text has only whitespace or nothing at all.
 */
export const assertTabText = (text: string): void => {
  if (text.includes('\0')) {
    throw new TabFileError('binary');
  }
  if (text.trim() === '') {
    throw new TabFileError('empty');
  }
};
