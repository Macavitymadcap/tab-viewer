import { decodeTabBytes } from './decode.ts';
import { normaliseTab } from './normalise.ts';
import { assertTabFileSize, assertTabText } from './validate.ts';

/**
 * Turns the bytes of a tab file into text that is ready to show.
 *
 * The file size is checked, the bytes are decoded, the text is checked, and then it is tidied.
 *
 * @param bytes - The contents of the file.
 * @returns The tidied text of the tab.
 * @throws {TabFileError} If the file is too large, binary or empty.
 */
export const readTabBytes = (bytes: Uint8Array): string => {
  assertTabFileSize(bytes.byteLength);
  const text = decodeTabBytes(bytes);
  assertTabText(text);
  return normaliseTab(text);
};

/** The title used when a file name has nothing left once the extension is removed. */
export const UNTITLED_TAB = 'Untitled tab';

/**
 * Makes a readable title from a tab's file name.
 *
 * The `.txt` extension is removed (in any letter case), hyphens and underscores become spaces, and repeated spaces
 * are collapsed. For example, `Jingle-Bell-Rock.txt` becomes `Jingle Bell Rock`.
 *
 * @param fileName - The name of the file, without any folder path.
 * @returns The title, or {@link UNTITLED_TAB} if nothing is left.
 */
export const titleFromFileName = (fileName: string): string => {
  const title = fileName
    .replace(/\.txt$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return title === '' ? UNTITLED_TAB : title;
};
