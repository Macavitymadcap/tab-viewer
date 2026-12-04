/** How many columns apart tab stops are when tab characters are expanded. */
export const TAB_STOP_WIDTH = 8;

/**
 * Replaces Windows (`\r\n`) and old Mac (`\r`) line endings with `\n`.
 *
 * @param text - The text to change.
 * @returns The text with only `\n` line endings.
 */
export const normaliseLineEndings = (text: string): string => text.replace(/\r\n?/g, '\n');

/**
 * Replaces each tab character in one line with spaces, up to the next tab stop, so that columns line up the way a
 * text editor shows them.
 *
 * @param line - One line of text, with no line breaks.
 * @param tabStopWidth - How many columns apart the tab stops are.
 * @returns The line with every tab character replaced by spaces.
 */
export const expandTabs = (line: string, tabStopWidth: number = TAB_STOP_WIDTH): string => {
  let result = '';
  let column = 0;
  for (const character of line) {
    const width = character === '\t' ? tabStopWidth - (column % tabStopWidth) : 1;
    result += character === '\t' ? ' '.repeat(width) : character;
    column += width;
  }
  return result;
};

/**
 * Tidies the text of a tab so it shows and measures correctly.
 *
 * Line endings become `\n`, tab characters become spaces, spaces at the end of each line are removed, and blank
 * lines at the end of the text are removed. Everything else is kept exactly as written.
 *
 * @param text - The decoded text of a tab file.
 * @returns The tidied text.
 */
export const normaliseTab = (text: string): string => {
  const lines = normaliseLineEndings(text)
    .split('\n')
    .map((line) => expandTabs(line).trimEnd());

  while (lines.length > 0 && lines.at(-1) === '') {
    lines.pop();
  }

  return lines.join('\n');
};
