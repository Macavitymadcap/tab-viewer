import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';
import { MAX_TAB_FILE_BYTES, tabFileErrorMessages } from '../domain/validate.ts';
import { App, APP_NAME } from './app.ts';
import './style.css';

const TAB_TEXT = 'INTRO\n|--5--7--|\n';

/** A file whose contents can never be read, like one deleted after it was chosen. */
class UnreadableFile extends File {
  override arrayBuffer(): Promise<ArrayBuffer> {
    return Promise.reject(new DOMException('The file could not be read.', 'NotReadableError'));
  }
}

let root: HTMLElement;
let app: App;

const textFile = (text: string, name = 'Jingle-Bell-Rock.txt'): File =>
  new File([text], name, { type: 'text/plain' });

const fileInput = (): HTMLInputElement =>
  root.querySelector<HTMLInputElement>('input[type="file"]')!;
const tab = (): HTMLPreElement => root.querySelector<HTMLPreElement>('.tab')!;
const heading = (): HTMLHeadingElement => root.querySelector<HTMLHeadingElement>('h1')!;
const errorMessage = (): HTMLElement => root.querySelector<HTMLElement>('[role="alert"]')!;
const emptyState = (): HTMLElement => root.querySelector<HTMLElement>('.empty-state')!;

/**
 * Chooses files in the file input the way the system file picker does, and fires its change event.
 *
 * @param files - The files to choose.
 */
const chooseFiles = (...files: File[]): void => {
  const transfer = new DataTransfer();
  for (const file of files) {
    transfer.items.add(file);
  }
  fileInput().files = transfer.files;
  fileInput().dispatchEvent(new Event('change'));
};

beforeEach(() => {
  document.title = APP_NAME;
  root = document.createElement('div');
  root.className = 'app';
  document.body.append(root);
  app = new App(root, { charWidthRatio: 0.5 });
});

afterEach(() => {
  app.destroy();
  root.remove();
});

describe('App', () => {
  describe('before a tab is opened', () => {
    it('shows the app name as the heading', () => {
      // Arrange
      const expected = APP_NAME;

      // Act
      const result = heading().textContent;

      // Assert
      expect(result).toBe(expected);
    });

    it('shows the empty state', () => {
      // Arrange
      const state = emptyState();

      // Act
      const result = state.checkVisibility();

      // Assert
      expect(result).toBe(true);
    });

    it('hides the tab', () => {
      // Arrange
      const pre = tab();

      // Act
      const result = pre.checkVisibility();

      // Assert
      expect(result).toBe(false);
    });

    it('hides the empty error message area', () => {
      // Arrange
      const error = errorMessage();

      // Act
      const result = error.checkVisibility();

      // Assert
      expect(result).toBe(false);
    });

    it('labels the file input "Open tab"', () => {
      // Arrange
      const input = fileInput();

      // Act
      const result = input.labels?.[0]?.textContent?.trim();

      // Assert
      expect(result).toBe('Open tab');
    });

    it('lets the file input choose text files only', () => {
      // Arrange
      const input = fileInput();

      // Act
      const result = input.accept;

      // Assert
      expect(result).toBe('.txt,text/plain');
    });
  });

  describe('open', () => {
    it('shows the text of the tab', async () => {
      // Arrange
      const file = textFile(TAB_TEXT);

      // Act
      await app.open(file);

      // Assert
      expect(tab().textContent).toBe('INTRO\n|--5--7--|');
    });

    it('shows the tab element', async () => {
      // Arrange
      const file = textFile(TAB_TEXT);

      // Act
      await app.open(file);

      // Assert
      expect(tab().checkVisibility()).toBe(true);
    });

    it('fits the tab to the width', async () => {
      // Arrange
      const file = textFile(TAB_TEXT);

      // Act
      await app.open(file);

      // Assert
      expect(tab().style.getPropertyValue('--tab-font-size')).toMatch(/^\d+(\.\d)?px$/);
    });

    it('shows the title from the file name as the heading', async () => {
      // Arrange
      const file = textFile(TAB_TEXT, 'Jingle-Bell-Rock.txt');

      // Act
      await app.open(file);

      // Assert
      expect(heading().textContent).toBe('Jingle Bell Rock');
    });

    it('sets the page title from the file name', async () => {
      // Arrange
      const file = textFile(TAB_TEXT, 'Jingle-Bell-Rock.txt');

      // Act
      await app.open(file);

      // Assert
      expect(document.title).toBe(`Jingle Bell Rock - ${APP_NAME}`);
    });

    it('hides the empty state', async () => {
      // Arrange
      const file = textFile(TAB_TEXT);

      // Act
      await app.open(file);

      // Assert
      expect(emptyState().checkVisibility()).toBe(false);
    });

    it('replaces the previous tab', async () => {
      // Arrange
      await app.open(textFile('first tab'));
      const second = textFile('second tab', 'second.txt');

      // Act
      await app.open(second);

      // Assert
      expect(tab().textContent).toBe('second tab');
    });

    it('clears an earlier error', async () => {
      // Arrange
      await app.open(textFile(''));
      const file = textFile(TAB_TEXT);

      // Act
      await app.open(file);

      // Assert
      expect(errorMessage().textContent).toBe('');
    });
  });

  describe('open with a file that cannot be shown', () => {
    it('shows the empty message for an empty file', async () => {
      // Arrange
      const file = textFile(' \n');

      // Act
      await app.open(file);

      // Assert
      expect(errorMessage().textContent).toBe(tabFileErrorMessages.empty);
    });

    it('shows the binary message for a binary file', async () => {
      // Arrange
      const file = new File([new Uint8Array([0x50, 0x4b, 0x00, 0x03])], 'archive.zip');

      // Act
      await app.open(file);

      // Assert
      expect(errorMessage().textContent).toBe(tabFileErrorMessages.binary);
    });

    it('shows the too large message for a file over the size limit', async () => {
      // Arrange
      const file = textFile('-'.repeat(MAX_TAB_FILE_BYTES + 1));

      // Act
      await app.open(file);

      // Assert
      expect(errorMessage().textContent).toBe(tabFileErrorMessages.tooLarge);
    });

    it('shows the unreadable message when the browser cannot read the file', async () => {
      // Arrange
      const file = new UnreadableFile([TAB_TEXT], 'gone.txt');

      // Act
      await app.open(file);

      // Assert
      expect(errorMessage().textContent).toBe(tabFileErrorMessages.unreadable);
    });

    it('shows the error message area', async () => {
      // Arrange
      const file = textFile('');

      // Act
      await app.open(file);

      // Assert
      expect(errorMessage().checkVisibility()).toBe(true);
    });

    it('keeps the current tab on screen', async () => {
      // Arrange
      await app.open(textFile(TAB_TEXT));
      const file = textFile('', 'empty.txt');

      // Act
      await app.open(file);

      // Assert
      expect(tab().textContent).toBe('INTRO\n|--5--7--|');
    });

    it('keeps the current heading', async () => {
      // Arrange
      await app.open(textFile(TAB_TEXT, 'Jingle-Bell-Rock.txt'));
      const file = textFile('', 'empty.txt');

      // Act
      await app.open(file);

      // Assert
      expect(heading().textContent).toBe('Jingle Bell Rock');
    });
  });

  describe('choosing a file in the file input', () => {
    it('opens the chosen file', async () => {
      // Arrange
      const file = textFile(TAB_TEXT);

      // Act
      chooseFiles(file);

      // Assert
      await expect.poll(() => tab().textContent).toBe('INTRO\n|--5--7--|');
    });

    it('clears the input so the same file can be chosen again', () => {
      // Arrange
      const file = textFile(TAB_TEXT);

      // Act
      chooseFiles(file);

      // Assert
      expect(fileInput().value).toBe('');
    });

    it('does nothing when the picker is closed without a file', async () => {
      // Arrange
      const noFiles: File[] = [];

      // Act
      chooseFiles(...noFiles);
      await Promise.resolve();

      // Assert
      expect([tab().hidden, errorMessage().textContent]).toEqual([true, '']);
    });
  });

  describe('destroy', () => {
    it('stops opening chosen files', async () => {
      // Arrange
      const file = textFile(TAB_TEXT);

      // Act
      app.destroy();
      chooseFiles(file);
      await new Promise((resolve) => setTimeout(resolve, 50));

      // Assert
      expect(tab().hidden).toBe(true);
    });
  });
});
