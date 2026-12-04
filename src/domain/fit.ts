/** The smallest font size, in CSS pixels, the tab is shown at. Below this, the tab scrolls sideways instead. */
export const MIN_TAB_FONT_SIZE = 6;

/** The largest font size, in CSS pixels, the tab is shown at, so a narrow tab does not become huge. */
export const MAX_TAB_FONT_SIZE = 24;

/** What {@link fitFontSize} needs to know. */
export interface FitInput {
  /** How many characters wide the longest line is. */
  columns: number;
  /** The width, in CSS pixels, the text must fit into. */
  availableWidth: number;
  /** The width of one character divided by the font size, for the monospace font in use. */
  charWidthRatio: number;
  /** The smallest font size to use. Defaults to {@link MIN_TAB_FONT_SIZE}. */
  minFontSize?: number;
  /** The largest font size to use. Defaults to {@link MAX_TAB_FONT_SIZE}. */
  maxFontSize?: number;
}

/** The result of {@link fitFontSize}. */
export interface FitResult {
  /** The font size to use, in CSS pixels. */
  fontSize: number;
  /** False when even the smallest font size is too wide, so the tab must scroll sideways. */
  fits: boolean;
}

/**
 * Works out the font size that makes the longest line of a tab fit the available width.
 *
 * The size is rounded down to 0.1 px, so rounding never makes the text overflow. It is then limited to the range
 * from `minFontSize` to `maxFontSize`.
 *
 * @param input - The tab width in columns, the space available and the font's character width ratio.
 * @returns The font size, and whether the tab fits at that size.
 * @throws {RangeError} If `charWidthRatio` is not a positive number.
 */
export const fitFontSize = ({
  columns,
  availableWidth,
  charWidthRatio,
  minFontSize = MIN_TAB_FONT_SIZE,
  maxFontSize = MAX_TAB_FONT_SIZE,
}: FitInput): FitResult => {
  if (!(charWidthRatio > 0) || !Number.isFinite(charWidthRatio)) {
    throw new RangeError(`charWidthRatio must be a positive number, got ${charWidthRatio}`);
  }
  if (columns <= 0) {
    return { fontSize: maxFontSize, fits: true };
  }

  const exact = availableWidth / (columns * charWidthRatio);
  const roundedDown = Math.floor(exact * 10) / 10;

  if (roundedDown < minFontSize) {
    return { fontSize: minFontSize, fits: false };
  }
  return { fontSize: Math.min(roundedDown, maxFontSize), fits: true };
};
