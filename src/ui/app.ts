import { readTabBytes, titleFromFileName } from '../domain/tab-file.ts';
import {
  assertTabFileSize,
  TabFileError,
  tabFileErrorMessages,
  type TabFileErrorKind,
} from '../domain/validate.ts';
import { measureCharWidthRatio } from './char-width.ts';
import { TabView } from './tab-view.ts';

/** The app name, shown before a tab is opened and at the end of the page title. */
export const APP_NAME = 'Tab Viewer';

const template = `
  <header class="app-header">
    <h1 class="app-title">${APP_NAME}</h1>
    <label class="open-button">
      Open tab
      <input class="visually-hidden" type="file" accept=".txt,text/plain" />
    </label>
  </header>
  <p class="error" role="alert"></p>
  <main class="app-main">
    <p class="empty-state">Open a plain-text (.txt) guitar or bass tab. It is sized to fit the width of your screen.</p>
    <pre class="tab" hidden></pre>
  </main>
`;

/** Options for {@link App}, mainly for tests. */
export interface AppOptions {
  /** The tab font's character width ratio. Measured in the page when not given. */
  charWidthRatio?: number;
}

/**
 * The whole app: an "Open tab" file input, a title, an error message area and the tab itself.
 */
export class App {
  readonly #input: HTMLInputElement;
  readonly #title: HTMLHeadingElement;
  readonly #error: HTMLParagraphElement;
  readonly #emptyState: HTMLParagraphElement;
  readonly #view: TabView;

  /**
   * Builds the app inside the root element and starts listening for chosen files.
   *
   * @param root - A rendered element to build the app in. Its contents are replaced.
   * @param options - Optional settings, see {@link AppOptions}.
   */
  constructor(
    root: HTMLElement,
    { charWidthRatio = measureCharWidthRatio(root) }: AppOptions = {},
  ) {
    root.innerHTML = template;
    this.#input = query(root, 'input[type="file"]');
    this.#title = query(root, '.app-title');
    this.#error = query(root, '.error');
    this.#emptyState = query(root, '.empty-state');
    this.#view = new TabView(query(root, '.tab'), charWidthRatio);
    this.#input.addEventListener('change', this.#onChange);
  }

  /**
   * Reads a file and shows it as a tab. If the file cannot be shown, shows an error and keeps the current tab.
   *
   * @param file - The file the user chose.
   * @returns A promise that settles when the tab or the error is on screen.
   */
  open = async (file: File): Promise<void> => {
    try {
      assertTabFileSize(file.size);
      const text = readTabBytes(new Uint8Array(await file.arrayBuffer()));
      this.#showTab(titleFromFileName(file.name), text);
    } catch (error) {
      this.#showError(error instanceof TabFileError ? error.kind : 'unreadable');
    }
  };

  /** Stops listening for files and for size changes. */
  destroy = (): void => {
    this.#input.removeEventListener('change', this.#onChange);
    this.#view.destroy();
  };

  #onChange = (): void => {
    const file = this.#input.files?.[0];
    // Clear the input, so choosing the same file again still fires a change.
    this.#input.value = '';
    if (file) {
      void this.open(file);
    }
  };

  #showTab(title: string, text: string): void {
    this.#error.textContent = '';
    this.#emptyState.hidden = true;
    this.#title.textContent = title;
    document.title = `${title} - ${APP_NAME}`;
    this.#view.show(text);
  }

  #showError(kind: TabFileErrorKind): void {
    this.#error.textContent = tabFileErrorMessages[kind];
  }
}

/**
 * Finds an element the app template always contains.
 *
 * @param root - The element to search in.
 * @param selector - A CSS selector for the element.
 * @returns The first matching element.
 * @throws {Error} If no element matches, which means the template and the selector disagree.
 */
const query = <T extends Element>(root: ParentNode, selector: string): T => {
  const element = root.querySelector<T>(selector);
  if (!element) {
    throw new Error(`App template has no element matching ${selector}`);
  }
  return element;
};
