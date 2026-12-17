# Right preview font size

Gives the right-sidebar file preview one shared, independent text font size.

- A compact `A  −  Auto  +` stepper sits in the document preview header beside the existing reload / open-in-app controls.
- `+` / `−` changes the right-preview text size from 10 to 28 px in 1 px steps; the middle button shows `Auto` or the chosen size and resets to Auto when clicked.
- One manual choice applies to all supported right-preview tabs in this browser and is stored in `localStorage` (`dsh-right-preview-font-size:v1`), so it survives reloads and switching files.
- It does not change the chat, chat code blocks, tool output, or DSH's global font settings.

## What it controls

| Preview | Covered |
| --- | --- |
| Plain text / logs | Yes — the code-style font is overridden inside `[data-textpreview-body]`. |
| Code / JSON / config (built-in CodeBlock and new CodeMirror preview) | Yes — `--dsw-font-markdown-code-block` is overridden only inside the right preview body. |
| QML | Yes — the QML renderer consumes `--dsh-right-preview-font-size` / `--dsh-right-preview-line-height` (or falls back to the DSH code font). |
| Markdown | Yes — the body, headings, tables, frontmatter and fenced code inherit the shared size; spacing keeps DSH's layout. |
| Images / PDF / HTML / Office / Excel | No — these keep their own renderer or zoom controls. |

`Auto` removes the root CSS variables, so DSH's own per-type sizes apply again (code 11 px, Markdown 14 px, depending on the user's global settings). A manual choice sets `--dsh-right-preview-font-size` and `--dsh-right-preview-line-height` on the document root; all selectors in the injected stylesheet are scoped under `[data-textpreview-body]`, which is the document preview's own scrollport.

## Implementation

- Client-only bundle; injects `slots` and `locale` and registers into the public list slot `sidebar.right.tab.document.actions` with id `right-preview-font`.
- Adds one stylesheet (`data-dsh-right-preview-font`) and cleans up both the stylesheet and root variables when disabled.
- No Host config, file writes, or external resources.
