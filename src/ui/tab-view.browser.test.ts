import { afterEach, describe, expect, it } from 'vite-plus/test';
import { TabView } from './tab-view.ts';

/** A ratio that makes the maths easy: an 80-column line at 12 px is 480 px wide. */
const RATIO = 0.5;
const EIGHTY_COLUMNS = '-'.repeat(80);

let container: HTMLDivElement;
let view: TabView;

/**
 * Adds a container of the given width to the page, with an unpadded, hidden `<pre>` inside it.
 *
 * @param width - The container width in CSS pixels.
 * @returns The `<pre>` element.
 */
const renderPre = (width: number): HTMLPreElement => {
  container = document.createElement('div');
  container.style.inlineSize = `${width}px`;
  const pre = document.createElement('pre');
  pre.style.margin = '0';
  pre.style.padding = '0';
  pre.hidden = true;
  container.append(pre);
  document.body.append(container);
  return pre;
};

/** Waits for the browser to render a frame, so resize observers have had a chance to run. */
const nextFrame = (): Promise<void> =>
  new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });

afterEach(() => {
  view.destroy();
  container.remove();
});

describe('TabView', () => {
  describe('show', () => {
    it('puts the text in the element', () => {
      // Arrange
      const pre = renderPre(480);
      view = new TabView(pre, RATIO);

      // Act
      view.show('INTRO\n|--5--|');

      // Assert
      expect(pre.textContent).toBe('INTRO\n|--5--|');
    });

    it('shows the element', () => {
      // Arrange
      const pre = renderPre(480);
      view = new TabView(pre, RATIO);

      // Act
      view.show(EIGHTY_COLUMNS);

      // Assert
      expect(pre.hidden).toBe(false);
    });

    it('sets the font size so the longest line fills the width', () => {
      // Arrange
      const pre = renderPre(480);
      view = new TabView(pre, RATIO);

      // Act
      view.show(`short\n${EIGHTY_COLUMNS}`);

      // Assert
      expect(pre.style.getPropertyValue('--tab-font-size')).toBe('12px');
    });

    it('marks the tab as fitting when it fits', () => {
      // Arrange
      const pre = renderPre(480);
      view = new TabView(pre, RATIO);

      // Act
      view.show(EIGHTY_COLUMNS);

      // Assert
      expect(pre.dataset.fits).toBe('true');
    });

    it('uses the minimum size and marks the tab as not fitting when the width is too small', () => {
      // Arrange
      const pre = renderPre(100);
      view = new TabView(pre, RATIO);

      // Act
      view.show(EIGHTY_COLUMNS);

      // Assert
      expect([pre.style.getPropertyValue('--tab-font-size'), pre.dataset.fits]).toEqual([
        '6px',
        'false',
      ]);
    });

    it('leaves out the element padding from the available width', () => {
      // Arrange
      const pre = renderPre(500);
      pre.style.paddingInline = '10px';
      view = new TabView(pre, RATIO);

      // Act
      view.show(EIGHTY_COLUMNS);

      // Assert
      expect(pre.style.getPropertyValue('--tab-font-size')).toBe('12px');
    });

    it('scrolls back to the start of the line for a new tab', () => {
      // Arrange
      const pre = renderPre(100);
      pre.style.overflowX = 'auto';
      view = new TabView(pre, RATIO);
      view.show(EIGHTY_COLUMNS);
      pre.scrollLeft = 50;

      // Act
      view.show(EIGHTY_COLUMNS);

      // Assert
      expect(pre.scrollLeft).toBe(0);
    });
  });

  describe('refit', () => {
    it('does nothing before a tab is shown', () => {
      // Arrange
      const pre = renderPre(480);
      view = new TabView(pre, RATIO);

      // Act
      view.refit();

      // Assert
      expect(pre.style.getPropertyValue('--tab-font-size')).toBe('');
    });

    it('runs again when the width changes', async () => {
      // Arrange
      const pre = renderPre(480);
      view = new TabView(pre, RATIO);
      view.show(EIGHTY_COLUMNS);

      // Act
      container.style.inlineSize = '720px';

      // Assert
      await expect.poll(() => pre.style.getPropertyValue('--tab-font-size')).toBe('18px');
    });
  });

  describe('destroy', () => {
    it('stops refitting when the width changes', async () => {
      // Arrange
      const pre = renderPre(480);
      view = new TabView(pre, RATIO);
      view.show(EIGHTY_COLUMNS);

      // Act
      view.destroy();
      container.style.inlineSize = '720px';
      await nextFrame();

      // Assert
      expect(pre.style.getPropertyValue('--tab-font-size')).toBe('12px');
    });
  });
});
