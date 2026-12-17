window.__ModuleLoader__.load({
  id: '@local/dsh-right-preview-font',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'rightPreviewFont'
    const STORAGE_KEY = 'dsh-right-preview-font-size:v1'
    const LEGACY_STORAGE_KEY = 'dsh-qml-highlight:font-size:v1'
    const ROOT_SIZE_VAR = '--dsh-right-preview-font-size'
    const ROOT_LINE_VAR = '--dsh-right-preview-line-height'
    const MIN_FONT_SIZE = 10
    const MAX_FONT_SIZE = 28
    const LINE_HEIGHT = '1.6'
    const DEFAULT_TEXT_SIZE = 14
    const DEFAULT_CODE_SIZE = 11

    function clampFontSize(value) {
      const rounded = Math.round(Number(value))
      if (!Number.isFinite(rounded)) return DEFAULT_TEXT_SIZE
      return Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, rounded))
    }

    function loadFontSizePreference() {
      try {
        const raw = globalThis.localStorage?.getItem(STORAGE_KEY) ?? globalThis.localStorage?.getItem(LEGACY_STORAGE_KEY)
        if (typeof raw !== 'string' || raw === '' || raw === 'auto') return null
        const value = Number(raw)
        return Number.isInteger(value) && value >= MIN_FONT_SIZE && value <= MAX_FONT_SIZE ? value : null
      } catch {
        return null
      }
    }

    function readComputedPx(name, fallback) {
      try {
        if (typeof document === 'undefined' || document.body === null || typeof getComputedStyle !== 'function') return fallback
        const raw = getComputedStyle(document.body).getPropertyValue(name)
        const parsed = Number.parseFloat(raw)
        return Number.isFinite(parsed) ? Math.round(parsed) : fallback
      } catch {
        return fallback
      }
    }

    function isMarkdownPath(path) {
      return typeof path === 'string' && /\.(?:md|markdown|mdx)$/i.test(path)
    }

    /**
     * Size that one step up/down starts from while the control is Auto.
     * Markdown prose follows DSH's content size; plain text/code/QML follow its code size.
     */
    function autoBaselineSize(absolutePath) {
      if (isMarkdownPath(absolutePath)) return readComputedPx('--dsh-content-font-size', DEFAULT_TEXT_SIZE)
      return readComputedPx('--dsh-code-font-size', DEFAULT_CODE_SIZE)
    }

    let fontSizePreference = loadFontSizePreference()
    const fontSizeListeners = new Set()

    function subscribeFontSize(listener) {
      fontSizeListeners.add(listener)
      return () => { fontSizeListeners.delete(listener) }
    }

    function notifyFontSizeListeners() {
      for (const listener of fontSizeListeners) {
        try { listener() } catch { /* one subscriber failure must not block others */ }
      }
    }

    function applyRootFontSize() {
      if (typeof document === 'undefined' || document.documentElement === null || document.documentElement.style === undefined) return
      const style = document.documentElement.style
      if (fontSizePreference === null) {
        style.removeProperty(ROOT_SIZE_VAR)
        style.removeProperty(ROOT_LINE_VAR)
      } else {
        style.setProperty(ROOT_SIZE_VAR, `${fontSizePreference}px`)
        style.setProperty(ROOT_LINE_VAR, LINE_HEIGHT)
      }
    }

    function clearRootFontSize() {
      if (typeof document === 'undefined' || document.documentElement === null || document.documentElement.style === undefined) return
      document.documentElement.style.removeProperty(ROOT_SIZE_VAR)
      document.documentElement.style.removeProperty(ROOT_LINE_VAR)
    }

    function setFontSizePreference(value) {
      const next = value === null || value === undefined ? null : clampFontSize(value)
      if (next === fontSizePreference) return
      fontSizePreference = next
      applyRootFontSize()
      try {
        globalThis.localStorage?.setItem(STORAGE_KEY, next === null ? 'auto' : String(next))
      } catch { /* storage is optional */ }
      notifyFontSizeListeners()
    }

    const zh = {
      group: '右侧预览字号',
      auto: '自动',
      autoHint: '跟随 DSH 全局字号，点击恢复自动',
      resetHint: '点击恢复自动字号',
      decrease: '减小右侧预览字号',
      increase: '增大右侧预览字号',
    }
    const en = {
      group: 'Right preview font size',
      auto: 'Auto',
      autoHint: 'Follows DSH global font size; click to reset to Auto',
      resetHint: 'Click to reset to Auto',
      decrease: 'Decrease right preview font size',
      increase: 'Increase right preview font size',
    }

    /**
     * Right-preview header contribution. One control drives every text preview in
     * the right pane through the root CSS variables set by this plugin.
     * @param {{ t: Function, absolutePath?: string }} props - locale and owner props.
     * @returns {object} header toolbar stepper.
     */
    function PreviewFontControl({ t, absolutePath }) {
      const [preference, setPreferenceState] = React.useState(fontSizePreference)
      React.useEffect(() => subscribeFontSize(() => setPreferenceState(fontSizePreference)), [])
      const baseline = autoBaselineSize(absolutePath)
      const effectiveFontSize = preference ?? baseline
      const decreaseFontSize = React.useCallback(() => {
        setFontSizePreference(effectiveFontSize - 1)
      }, [effectiveFontSize])
      const increaseFontSize = React.useCallback(() => {
        setFontSizePreference(effectiveFontSize + 1)
      }, [effectiveFontSize])
      const resetFontSize = React.useCallback(() => {
        setFontSizePreference(null)
      }, [])
      return h('div', {
        className: 'dsh-rpf-control',
        role: 'group',
        'aria-label': t('group'),
        'data-dsh-right-preview-font': '',
      },
      h('span', { className: 'dsh-rpf-mark', 'aria-hidden': true }, 'A'),
      h('button', {
        type: 'button',
        className: 'dsh-rpf-btn',
        'aria-label': t('decrease'),
        title: t('decrease'),
        disabled: effectiveFontSize <= MIN_FONT_SIZE,
        onClick: decreaseFontSize,
      }, '−'),
      h('button', {
        type: 'button',
        className: 'dsh-rpf-value',
        'aria-label': preference === null ? `${t('autoHint')} (${baseline}px)` : `${t('resetHint')} (${preference}px)`,
        title: preference === null ? `${t('autoHint')} (${baseline}px)` : `${preference}px · ${t('resetHint')}`,
        onClick: resetFontSize,
      }, preference === null ? t('auto') : `${preference}px`),
      h('button', {
        type: 'button',
        className: 'dsh-rpf-btn',
        'aria-label': t('increase'),
        title: t('increase'),
        disabled: effectiveFontSize >= MAX_FONT_SIZE,
        onClick: increaseFontSize,
      }, '+'))
    }

    const STYLES = `
/* Scope every typography override to the right-sidebar document preview body. */
[data-textpreview-body] {
  --dsh-rpf-md-base: var(--dsh-right-preview-font-size, var(--dsh-content-font-size, 14px));
  --dsh-rpf-md-delta: calc(var(--dsh-rpf-md-base) - 14px);
  --dsh-rpf-md-secondary: min(calc(var(--dsh-rpf-md-base) - 1px), max(13px, calc(var(--dsh-rpf-md-base) - 2px)));
  --dsh-rpf-md-secondary-delta: calc(var(--dsh-rpf-md-secondary) - 13px);
  --dsw-font-markdown-base: var(--dsh-rpf-md-base) / calc(24px + var(--dsh-rpf-md-delta)) var(--dsw-font-family, system-ui, sans-serif);
  --dsw-font-markdown-base-strong: 600 var(--dsh-rpf-md-base) / calc(24px + var(--dsh-rpf-md-delta)) var(--dsw-font-family, system-ui, sans-serif);
  --dsw-font-markdown-h1: 700 calc(21px + var(--dsh-rpf-md-delta)) / calc(30px + var(--dsh-rpf-md-delta)) var(--dsw-font-family, system-ui, sans-serif);
  --dsw-font-markdown-h2: 700 calc(19px + var(--dsh-rpf-md-delta)) / calc(28px + var(--dsh-rpf-md-delta)) var(--dsw-font-family, system-ui, sans-serif);
  --dsw-font-markdown-h3: 700 calc(18px + var(--dsh-rpf-md-delta)) / calc(26px + var(--dsh-rpf-md-delta)) var(--dsw-font-family, system-ui, sans-serif);
  --dsw-font-markdown-h4: 600 var(--dsh-rpf-md-base) / calc(24px + var(--dsh-rpf-md-delta)) var(--dsw-font-family, system-ui, sans-serif);
  --dsw-font-markdown-table: var(--dsh-rpf-md-secondary) / calc(22px + var(--dsh-rpf-md-secondary-delta)) var(--dsw-font-family, system-ui, sans-serif);
  --dsw-font-markdown-table-head: 500 var(--dsh-rpf-md-secondary) / calc(22px + var(--dsh-rpf-md-secondary-delta)) var(--dsw-font-family, system-ui, sans-serif);
  --dsw-font-markdown-small: max(11px, calc(var(--dsh-rpf-md-base) - 2px)) / calc(20px + var(--dsh-rpf-md-delta)) var(--dsw-font-family, system-ui, sans-serif);
  --dsw-font-markdown-code-block: var(--dsh-right-preview-font-size, var(--dsh-code-font-size, 11px)) / var(--dsh-right-preview-line-height, calc(19px + var(--dsh-code-font-delta, 0px))) var(--ds-font-family-code, var(--dsw-font-mono, ui-monospace, monospace));
  --dsw-font-markdown-code-block-font-size: var(--dsh-right-preview-font-size, var(--dsh-code-font-size, 11px));
  --dsw-font-markdown-code-block-line-height: var(--dsh-right-preview-line-height, calc(19px + var(--dsh-code-font-delta, 0px)));
}
[data-textpreview-body] [data-document-markdown] li::marker {
  line-height: inherit;
}
.dsh-rpf-control {
  display: inline-flex;
  align-items: center;
  flex: none;
  gap: 2px;
  height: 28px;
  color: var(--dsw-alias-label-secondary);
  font-family: var(--dsw-font-family, system-ui, sans-serif);
}
.dsh-rpf-mark {
  margin-inline-end: 2px;
  color: var(--dsw-alias-label-tertiary);
  font: 600 12px/1 var(--dsw-font-family, system-ui, sans-serif);
  user-select: none;
}
.dsh-rpf-btn,
.dsh-rpf-value {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  flex: none;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  cursor: pointer;
}
.dsh-rpf-btn {
  width: 24px;
  font: 14px/1 var(--dsw-font-family, system-ui, sans-serif);
}
.dsh-rpf-value {
  min-width: 40px;
  padding: 0 6px;
  font: 12px/1 var(--dsw-font-family, system-ui, sans-serif);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsh-rpf-btn:not(:disabled):hover,
.dsh-rpf-value:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12));
}
.dsh-rpf-btn:disabled {
  opacity: 0.35;
  cursor: default;
}
.dsh-rpf-btn:focus-visible,
.dsh-rpf-value:focus-visible {
  outline: 1px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4d6bfe));
  outline-offset: 2px;
}
`

    function installStyles() {
      if (typeof document === 'undefined') return () => {}
      const style = document.createElement('style')
      style.setAttribute('data-dsh-right-preview-font', '')
      style.textContent = STYLES
      document.head.appendChild(style)
      return () => { style.remove() }
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en, ja: en, es: en, fr: en, de: en, ru: en, pt: en }), 'right-preview-font: dictionaries')
      ctx.effect(() => installStyles(), 'right-preview-font: styles')
      ctx.effect(() => {
        applyRootFontSize()
        return clearRootFontSize
      }, 'right-preview-font: root variables')
      ctx.effect(() => ctx.slots.inject('sidebar.right.tab.document.actions', () => ctx.slots.register({
        name: 'sidebar.right.tab.document.actions',
        id: 'right-preview-font',
        order: -10,
        locale: NS,
      }, PreviewFontControl)), 'right-preview-font: header control')
    }

    if (globalThis.__DSH_RIGHT_PREVIEW_FONT_TEST__ === true) {
      globalThis.__DSH_RIGHT_PREVIEW_FONT_TEST_API__ = {
        NS, STORAGE_KEY, ROOT_SIZE_VAR, ROOT_LINE_VAR, MIN_FONT_SIZE, MAX_FONT_SIZE,
        clampFontSize, autoBaselineSize, isMarkdownPath, PreviewFontControl, apply,
        zh, en, STYLES, applyRootFontSize,
        getFontSizePreference: () => fontSizePreference,
        setFontSizePreference,
      }
    }

    return {
      inject: ['slots', 'locale'],
      apply,
    }
  },
})
