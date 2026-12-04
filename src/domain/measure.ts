/**
 * Finds how many characters wide the longest line of the text is.
 *
 * Characters are counted as Unicode code points, so a character outside the Basic Multilingual Plane counts as one.
 *
 * @param text - Text with `\n` line endings and no tab characters.
 * @returns The length of the longest line, or 0 for empty text.
 */
export const longestLineLength = (text: string): number =>
  text.split('\n').reduce((longest, line) => Math.max(longest, Array.from(line).length), 0);
