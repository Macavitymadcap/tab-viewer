# Tab Viewer: Design

Tab Viewer shows plain-text (`.txt`) bass and guitar tabs on a phone. The user opens a tab file from the phone's
storage. The app shows it at a size that fits the screen width, so every bar of the staff is visible without
scrolling sideways.

The app runs entirely in the browser. It is a static site on GitHub Pages with no server and no accounts.

## Overview and scope

### In scope

- Opening one `.txt` tab file at a time from the device.
- Showing the tab exactly as written: monospace, no wrapping, whitespace kept.
- Scaling the text so the longest line fits the screen width (fit to width).
- Light and dark themes that follow the system setting.
- An installable **Progressive Web App (PWA)** that works offline after the first load (milestone 4).

### Out of scope (for now)

- Saving tabs or a library of tabs (see [Later ideas](#later-ideas)).
- Parsing the tab into notes, bars or sections. The text is shown as-is.
- Editing tabs.
- Other formats (Guitar Pro, MusicXML, PDF).

### Target platform

The primary device is a Samsung phone running Chrome for Android, in dark mode. The app targets Baseline Widely
available features, which Chrome supports in full. The app uses newer APIs only when the browser supports them.

iOS and Safari get no special handling beyond what the PWA standards need. The page will probably work there, but
nobody tests it.

## Tab files

The two files in `examples/` show the common shape of a text tab:

- A header with the title, the tabber's name and the tuning.
- Section labels (`INTRO`, `VERSE 1`) with note-length marks (`s`) above the staff.
- One staff line per string, with bars split by `|`. Bass tabs have four strings and guitar tabs six.
- Lines up to about 80 characters wide, and 70 to 80 lines long.

Real-world tab files also vary in ways the app must handle:

| Variation                                       | Handling                                                      |
| ----------------------------------------------- | ------------------------------------------------------------- |
| Windows line endings (`\r\n`) or old Mac (`\r`) | Normalised to `\n`.                                           |
| Tab characters used for spacing                 | Expanded to spaces at 8-column tab stops, so columns line up. |
| Trailing spaces, trailing blank lines           | Removed. Otherwise they make a line seem wider than it looks. |
| UTF-8, with or without a byte order mark (BOM)  | Decoded as UTF-8. The BOM is dropped.                         |
| Windows-1252 (common in older tabs)             | If the bytes are not valid UTF-8, decoded as Windows-1252.    |
| Empty file, a binary file, or a very large file | Rejected with a clear message (see [Errors](#errors)).        |

The text is always inserted with `textContent`, never as HTML, so a file cannot inject markup or scripts.

## Screens and flows

There is one screen.

### Empty state

Shown on first load. It contains the app name, one sentence that explains what to do, and an **Open tab** button.

### Viewing a tab

1. The user taps **Open tab** and the system file picker opens. **Open tab** is a `<label>` styled as a button,
   around a visually hidden `<input type="file" accept=".txt,text/plain">`, so the native input keeps its
   semantics and keyboard support.
2. The app reads the file, decodes and normalises it, and shows it in a `<pre>` element.
3. The page title becomes `<file name without .txt> - Tab Viewer`, and the header shows the same name.
4. The font size is set so the longest line fits the screen width.
5. When the screen width changes (rotation, split screen), the font size is recalculated.
6. The header stays compact so the tab gets most of the screen. **Open tab** stays available to choose another file.

Pinch zoom is never disabled, so the user can still zoom into a part of the tab.

### Errors

Errors are shown in a message area above the tab with `role="alert"`. If a tab is already on screen, it stays.

| Error kind   | Cause                             | Message                                    |
| ------------ | --------------------------------- | ------------------------------------------ |
| `empty`      | The file has no visible text.     | "This file is empty."                      |
| `tooLarge`   | The file is larger than 1 MB.     | "This file is too large to be a text tab." |
| `binary`     | The text contains NUL characters. | "This file does not look like a text tab." |
| `unreadable` | The browser cannot read the file. | "Cannot read this file. Try again."        |

The messages live in one lookup map keyed by error kind.

## Fit to width

The goal is to fit the longest line exactly into the width of the tab area.

- **Columns:** the length of the longest line after normalisation.
- **Character width ratio:** the width of one monospace character divided by the font size. The app measures this
  once at start-up with a hidden element sized `1ch` at a known font size, because it depends on the device's
  monospace font.
- **Available width:** the content width of the tab container, from a `ResizeObserver`.

The font size is `availableWidth / (columns x ratio)`, rounded down to 0.1 px so subpixel rounding never makes the
text overflow. It is then clamped:

- At most 24 px, so a narrow tab does not become huge.
- At least 6 px, the smallest size that stays readable. Below that, the tab is shown at 6 px and scrolls
  sideways (`overflow-x: auto`).

The result is set as a CSS custom property (`--tab-font-size`) on the `<pre>`. Line height is about 1.2, so the
string lines of a staff stay close together and read as one block.

Example: the viewport of a typical phone is 412 px wide. There, an 80-column tab gives text of about 8 px when
the phone is upright and about 15 px when it is turned sideways.

## Theme

- `color-scheme: light dark` on `:root`, and colour tokens built with `light-dark()`, so the app follows the system
  setting. Dark mode is the main case and gets the most care.
- Two `<meta name="theme-color">` tags, one for each scheme, so the Chrome toolbar matches.
- `<meta name="text-scale" content="scale">`, so the app text follows the Android font size setting. The tab
  itself ignores it, because fit to width sets its size.
- Plain CSS with custom properties. No CSS framework.
- `100dvh` and safe-area padding (`env(safe-area-inset-*)`), with `viewport-fit=cover`.
- A visible `:focus-visible` outline on every control.

## Architecture

Plain TypeScript and DOM APIs, with no UI framework. Code lives in flat folders, with tests beside the modules.

```text
src/
  main.ts                 entry point: imports the CSS, creates the App
  domain/                 pure logic, no DOM, 100% test coverage
    decode.ts             bytes -> string (UTF-8, falls back to Windows-1252)
    normalise.ts          line endings, tab expansion, trailing whitespace
    measure.ts            longest line length
    validate.ts           file size and content rules, error kinds and messages
    tab-file.ts           bytes -> tab text (all the steps above), title from file name
    fit.ts                font size from columns, width and ratio
  ui/                     DOM code, tested in a real browser
    app.ts                App class: file input, header, errors, title
    tab-view.ts           TabView class: the <pre>, ResizeObserver, refitting
    char-width.ts         measures the character width ratio
    style.css             tokens, layout, theme
```

- **Domain functions are pure.** They take values and return values, so they run in Node tests.
- **UI classes own their state** in `#private` fields, set up in the constructor. Handlers passed as callbacks are
  arrow-function fields, so they stay bound. Each class has a `destroy` method that disconnects observers and
  listeners.
- **Errors** are a `TabFileError` with a `kind`. The UI gets the message from the lookup map.

## Tooling

| Tool                    | Use                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------ |
| Node 26 (`.nvmrc`), npm | Runtime and package manager.                                                         |
| Vite+ (`vp`)            | Dev server, build, Oxlint (type-aware), Oxfmt, Vitest.                               |
| TypeScript              | Strict, browser settings, `noEmit`. Vite+ runs the typecheck.                        |
| Vitest                  | Node unit tests for `src/domain`, browser tests in Playwright Chromium for `src/ui`. |
| vite-plugin-pwa         | Manifest and service worker (milestone 4).                                           |

Scripts: `dev`, `build`, `preview`, `check`, `fix`, `lint`, `format`, `test`, `test:watch`, `test:coverage`.

## Testing

- `src/domain/**`: Node unit tests, 100% coverage. Cover the edge cases in [Tab files](#tab-files) and the clamp
  boundaries in [Fit to width](#fit-to-width).
- `src/ui/**`: Vitest browser mode in Chromium, at least 90% coverage. Tests build a `File` in code and pass it to
  the input. They make sure that the text, the title and the error messages are correct. They also make sure that
  the font size changes when the container width changes.
- Tests use small synthetic tabs written for the tests, not the files in `examples/`.

## Deployment

- One GitHub Actions workflow, `.github/workflows/ci.yml`. Every pull request runs check, test and build. A push to
  `main` runs the same job, then deploys the built `dist/` to GitHub Pages.
- Vite `base` is `/tab-viewer/`, the repository name.
- `main` is protected: changes go through pull requests, and the CI check must pass.
- The site is served at `https://<owner>.github.io/tab-viewer/`.

## Milestones

Each milestone is one branch and one pull request, named `tab-viewer-NNNN`.

1. `tab-viewer-0001`: this design document.
2. `tab-viewer-0002`: scaffold, tooling, CI and Pages deployment of a placeholder page.
3. `tab-viewer-0003`: domain logic (`decode`, `normalise`, `measure`, `validate`, `fit`) with full test coverage,
   and the viewer UI (open a file, show it, fit to width, errors, theme) with browser tests. These two milestones
   shipped together in one pull request.
4. `tab-viewer-0004`: PWA: manifest, icons, offline precaching, update prompt.

## Later ideas

- Remember the last opened tab, so it is still there after a reload (`localStorage` is enough for one small file).
- A library of saved tabs in IndexedDB, with a list screen.
- Open tabs from other apps through the manifest `share_target`, which Chrome for Android supports.
- Keep the screen on while a tab is open (Screen Wake Lock API).
- Auto-scroll at a chosen speed while playing.
- Highlight section labels and note-length lines.
