import { describe, expect, it } from 'vite-plus/test';
import { fitFontSize, MAX_TAB_FONT_SIZE, MIN_TAB_FONT_SIZE } from './fit.ts';

describe('fitFontSize', () => {
  describe('when the tab fits between the limits', () => {
    it('makes the longest line exactly fill the width', () => {
      // Arrange
      const input = { columns: 80, availableWidth: 480, charWidthRatio: 0.5 };

      // Act
      const result = fitFontSize(input);

      // Assert
      expect(result).toEqual({ fontSize: 12, fits: true });
    });

    it('rounds the size down to 0.1 px', () => {
      // Arrange
      const input = { columns: 80, availableWidth: 412, charWidthRatio: 0.6 };

      // Act
      const result = fitFontSize(input);

      // Assert
      expect(result.fontSize).toBe(8.5);
    });

    it('never makes the line wider than the available width', () => {
      // Arrange
      const input = { columns: 77, availableWidth: 359, charWidthRatio: 0.6021 };

      // Act
      const result = fitFontSize(input);

      // Assert
      expect(result.fontSize * input.columns * input.charWidthRatio).toBeLessThanOrEqual(
        input.availableWidth,
      );
    });
  });

  describe('at the minimum font size', () => {
    it('fits when the exact size is the minimum', () => {
      // Arrange
      const input = { columns: 100, availableWidth: 300, charWidthRatio: 0.5 };

      // Act
      const result = fitFontSize(input);

      // Assert
      expect(result).toEqual({ fontSize: MIN_TAB_FONT_SIZE, fits: true });
    });

    it('uses the minimum and does not fit when the exact size is just below it', () => {
      // Arrange
      const input = { columns: 100, availableWidth: 299, charWidthRatio: 0.5 };

      // Act
      const result = fitFontSize(input);

      // Assert
      expect(result).toEqual({ fontSize: MIN_TAB_FONT_SIZE, fits: false });
    });

    it('uses the minimum and does not fit when there is no width', () => {
      // Arrange
      const input = { columns: 80, availableWidth: 0, charWidthRatio: 0.6 };

      // Act
      const result = fitFontSize(input);

      // Assert
      expect(result).toEqual({ fontSize: MIN_TAB_FONT_SIZE, fits: false });
    });
  });

  describe('at the maximum font size', () => {
    it('uses the maximum when the exact size is the maximum', () => {
      // Arrange
      const input = { columns: 10, availableWidth: 120, charWidthRatio: 0.5 };

      // Act
      const result = fitFontSize(input);

      // Assert
      expect(result).toEqual({ fontSize: MAX_TAB_FONT_SIZE, fits: true });
    });

    it('limits a short tab to the maximum', () => {
      // Arrange
      const input = { columns: 10, availableWidth: 1000, charWidthRatio: 0.5 };

      // Act
      const result = fitFontSize(input);

      // Assert
      expect(result).toEqual({ fontSize: MAX_TAB_FONT_SIZE, fits: true });
    });

    it('uses the maximum for a tab with no columns', () => {
      // Arrange
      const input = { columns: 0, availableWidth: 400, charWidthRatio: 0.6 };

      // Act
      const result = fitFontSize(input);

      // Assert
      expect(result).toEqual({ fontSize: MAX_TAB_FONT_SIZE, fits: true });
    });
  });

  describe('with custom limits', () => {
    it('uses a custom minimum', () => {
      // Arrange
      const input = { columns: 100, availableWidth: 300, charWidthRatio: 0.5, minFontSize: 8 };

      // Act
      const result = fitFontSize(input);

      // Assert
      expect(result).toEqual({ fontSize: 8, fits: false });
    });

    it('uses a custom maximum', () => {
      // Arrange
      const input = { columns: 10, availableWidth: 1000, charWidthRatio: 0.5, maxFontSize: 40 };

      // Act
      const result = fitFontSize(input);

      // Assert
      expect(result).toEqual({ fontSize: 40, fits: true });
    });
  });

  describe('with an invalid character width ratio', () => {
    it('rejects a ratio of 0', () => {
      // Arrange
      const input = { columns: 80, availableWidth: 400, charWidthRatio: 0 };

      // Act
      const act = () => fitFontSize(input);

      // Assert
      expect(act).toThrow(RangeError);
    });

    it('rejects a negative ratio', () => {
      // Arrange
      const input = { columns: 80, availableWidth: 400, charWidthRatio: -0.6 };

      // Act
      const act = () => fitFontSize(input);

      // Assert
      expect(act).toThrow(RangeError);
    });

    it('rejects NaN', () => {
      // Arrange
      const input = { columns: 80, availableWidth: 400, charWidthRatio: Number.NaN };

      // Act
      const act = () => fitFontSize(input);

      // Assert
      expect(act).toThrow(RangeError);
    });

    it('rejects Infinity', () => {
      // Arrange
      const input = { columns: 80, availableWidth: 400, charWidthRatio: Number.POSITIVE_INFINITY };

      // Act
      const act = () => fitFontSize(input);

      // Assert
      expect(act).toThrow(RangeError);
    });
  });
});
