/** The character width ratio used when it cannot be measured. Most monospace fonts are close to 0.6. */
export const FALLBACK_CHAR_WIDTH_RATIO = 0.6;

const PROBE_FONT_SIZE = 100;
const PROBE_CHARACTERS = 100;

/**
 * Measures the width of one character of the tab font, divided by the font size.
 *
 * A hidden line of characters is added to the host element, measured and removed. The host must be rendered,
 * because a hidden element has no width.
 *
 * @param host - A rendered element to measure inside.
 * @returns The ratio, or {@link FALLBACK_CHAR_WIDTH_RATIO} if nothing could be measured.
 */
export const measureCharWidthRatio = (host: HTMLElement): number => {
  const probe = document.createElement('span');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = [
    'position: absolute',
    'visibility: hidden',
    'white-space: pre',
    `font-size: ${PROBE_FONT_SIZE}px`,
    'font-family: var(--tab-font, monospace)',
  ].join(';');
  probe.textContent = '0'.repeat(PROBE_CHARACTERS);

  host.append(probe);
  const width = probe.getBoundingClientRect().width;
  probe.remove();

  const ratio = width / PROBE_CHARACTERS / PROBE_FONT_SIZE;
  return ratio > 0 ? ratio : FALLBACK_CHAR_WIDTH_RATIO;
};
