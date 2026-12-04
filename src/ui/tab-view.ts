import { fitFontSize } from '../domain/fit.ts';
import { longestLineLength } from '../domain/measure.ts';

/**
 * Shows the text of a tab in a `<pre>` element and keeps its font size fitted to the element's width.
 *
 * The font size is set as the `--tab-font-size` custom property. `data-fits` is `"false"` when even the smallest
 * font size is too wide, so the tab scrolls sideways.
 */
export class TabView {
  readonly #pre: HTMLPreElement;
  readonly #charWidthRatio: number;
  readonly #observer: ResizeObserver;
  #columns = 0;

  /**
   * Starts watching the element's size, so the tab refits when the screen width changes.
   *
   * @param pre - The element to show the tab in. It stays hidden until a tab is shown.
   * @param charWidthRatio - The width of one character of the tab font, divided by the font size.
   */
  constructor(pre: HTMLPreElement, charWidthRatio: number) {
    this.#pre = pre;
    this.#charWidthRatio = charWidthRatio;
    this.#observer = new ResizeObserver(this.refit);
    this.#observer.observe(pre);
  }

  /**
   * Shows the text of a tab and fits it to the width.
   *
   * @param text - Tidied tab text, with `\n` line endings and no tab characters.
   */
  show = (text: string): void => {
    this.#pre.textContent = text;
    this.#pre.hidden = false;
    this.#pre.scrollLeft = 0;
    this.#columns = longestLineLength(text);
    this.refit();
  };

  /** Sets the font size so the longest line fits the current width. Does nothing until a tab is shown. */
  refit = (): void => {
    if (this.#pre.hidden) {
      return;
    }
    const { fontSize, fits } = fitFontSize({
      columns: this.#columns,
      availableWidth: this.#contentWidth(),
      charWidthRatio: this.#charWidthRatio,
    });
    this.#pre.style.setProperty('--tab-font-size', `${fontSize}px`);
    this.#pre.dataset.fits = String(fits);
  };

  /** Stops watching the element's size. */
  destroy = (): void => {
    this.#observer.disconnect();
  };

  /** The width inside the element's padding, in CSS pixels. */
  #contentWidth(): number {
    const style = getComputedStyle(this.#pre);
    const padding =
      Number.parseFloat(style.paddingInlineStart) + Number.parseFloat(style.paddingInlineEnd);
    return this.#pre.clientWidth - padding;
  }
}
