# docsify-title-mark [:mark plugin|A tiny heading mark plugin for docsify|info]

[![](https://data.jsdelivr.com/v1/package/npm/@sy-records/docsify-title-mark/badge)](https://www.jsdelivr.com/package/npm/@sy-records/docsify-title-mark)
[![](https://img.shields.io/npm/v/@sy-records/docsify-title-mark.svg?style=flat-square)](https://www.npmjs.com/package/@sy-records/docsify-title-mark)
[![](https://img.shields.io/npm/l/@sy-records/docsify-title-mark)](https://github.com/sy-records/docsify-title-mark/blob/main/LICENSE)
[![Test](https://github.com/sy-records/docsify-title-mark/actions/workflows/test.yml/badge.svg)](https://github.com/sy-records/docsify-title-mark/actions/workflows/test.yml)

A docsify plugin that adds flexible, hoverable marks to headings. It is useful
for API status notes, optional steps, version badges, migration hints, and
anything else that should stay close to a section title without becoming part of
the actual content.

## Quick Start [:mark recommended|Works with Markdown syntax only|success]

Load docsify and this plugin:

```html
<script>
  window.$docsify = {
    titleMark: true,
  };
</script>
<script src="//cdn.jsdelivr.net/npm/docsify/dist/docsify.min.js"></script>
<script src="//cdn.jsdelivr.net/npm/@sy-records/docsify-title-mark@1/dist/index.min.js"></script>
```

Then add a mark at the end of any Markdown heading:

```markdown
# Install [:mark optional]

## Advanced config [:mark beta|Available in the next release|info]
```

## Markdown Syntax [:mark inline|Write marks directly in headings|info]

The syntax is:

```markdown
[:mark content|hover title|variant]
```

Only `content` is required. `hover title` is shown as the native title tooltip,
and `variant` switches the built-in color style.

```markdown
## Basic label [:mark new]

## With tooltip [:mark beta|This feature may change]

## With variant [:mark optional|You can skip this section|warning]
```

## Built-In Variants [:mark colors|info, success, warning, muted|muted]

The plugin ships with a small set of neutral variants:

### Info Mark [:mark info|General information|info]

Use `info` for notes, beta APIs, docs tips, or other low-risk annotations.

### Success Mark [:mark success|Ready for production|success]

Use `success` for stable features, recommended paths, and completed migration
steps.

### Warning Mark [:mark warning|Pay attention before using this|warning]

Use `warning` for optional setup, breaking changes, compatibility notes, or
advanced usage.

### Muted Mark [:mark muted|Quiet secondary metadata|muted]

Use `muted` for less important labels such as platform names, defaults, or
documentation-only metadata.

## Hover Content [:mark hover me|This text appears when you hover the mark|info]

The second field becomes hover text:

```markdown
## Hover Content [:mark hover me|This text appears when you hover the mark|info]
```

This keeps headings compact while still allowing longer context where readers
need it.

## Configured Heading

This heading receives its mark from `window.$docsify.titleMark.marks`.

The heading above has no Markdown mark. Its label is configured in
`docs/index.html`:

```js
window.$docsify = {
  titleMark: {
    marks: {
      '#configured-heading': {
        content: 'configured',
        hoverContent: 'Added from $docsify.titleMark.marks',
        variant: 'success',
      },
    },
  },
};
```

## Heading Text Match

Configured marks can be matched by heading id, `#id`, exact text, or lowercase
text. This is helpful when generated docs should keep Markdown source clean.

## Release Notes

This heading is also marked from configuration. Try this pattern for changelog
sections, versioned docs, or generated API pages.

## Custom Class

You can provide `className` for a mark and define the style yourself:

```js
window.$docsify = {
  titleMark: {
    marks: {
      '#custom-class': {
        content: 'custom',
        className: 'docsify-title-mark-demo',
      },
    },
  },
};
```

## Common Patterns [:mark examples|Copy these into your docs|success]

```markdown
## Installation [:mark required|Do this before using the package|warning]

## Browser Support [:mark modern|Targets current evergreen browsers|info]

## Legacy API [:mark deprecated|Use the new client instead|warning]

## CLI Reference [:mark stable|Safe to rely on|success]

## Internal Notes [:mark docs only|Not part of the runtime package|muted]
```

## Sidebar Behavior [:mark clean|Marks are removed from sidebar titles|info]

Docsify may derive sidebar titles from headings. This plugin keeps the rendered
heading mark in the main content and cleans mark syntax from generated sidebar
links, so the sidebar stays readable.

## Options Reference [:mark config|All fields are optional|muted]

```js
window.$docsify = {
  titleMark: {
    allowHTML: false,
    className: '',
    container: '.markdown-section',
    content: '',
    hoverContent: '',
    marks: {},
    selector: 'h1, h2, h3, h4, h5, h6',
    style: true,
    syntax: true,
    title: '',
    variant: '',
  },
};
```

Set `style: false` when you want to provide all CSS yourself. Set
`titleMark: false` to disable the plugin.
