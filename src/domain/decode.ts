/**
 * Turns the raw bytes of a tab file into text.
 *
 * The bytes are read as UTF-8 first. If they are not valid UTF-8, they are read as Windows-1252, the encoding many
 * older text tabs were saved in. A UTF-8 byte order mark at the start is dropped.
 *
 * @param bytes - The contents of the file.
 * @returns The decoded text.
 */
export const decodeTabBytes = (bytes: Uint8Array): string => {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
};
