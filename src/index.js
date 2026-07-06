(function (global) {
  'use strict';

  var MARK_RE = /\s*\[:mark\s+([^\]|]+?)(?:\|([^\]|]*?))?(?:\|([^\]]*?))?\]\s*$/i;
  var STYLE_ID = 'docsify-title-mark-style';
  var SYNTAX_ATTR = 'data-docsify-title-mark';
  var DEFAULT_SELECTOR = 'h1, h2, h3, h4, h5, h6';

  var defaultOptions = {
    allowHTML: false,
    className: '',
    container: '.markdown-section',
    content: '',
    hoverContent: '',
    marks: {},
    selector: DEFAULT_SELECTOR,
    style: true,
    syntax: true,
    title: '',
    variant: '',
  };

  var defaultStyle =
    '.docsify-title-mark{display:inline-flex;align-items:center;vertical-align:super;margin-left:.35em;padding:.08em .42em;border-radius:.7em;background:#eef2ff;color:#3730a3;font-size:.56em;font-weight:600;line-height:1.35;white-space:nowrap;transform:translateY(-.12em);transition:background-color .16s ease,color .16s ease,border-color .16s ease}.docsify-title-mark:hover,.docsify-title-mark:focus{background:#3730a3;color:#fff}.docsify-title-mark--warning{background:#fff7ed;color:#9a3412}.docsify-title-mark--warning:hover,.docsify-title-mark--warning:focus{background:#9a3412;color:#fff}.docsify-title-mark--success{background:#ecfdf5;color:#047857}.docsify-title-mark--success:hover,.docsify-title-mark--success:focus{background:#047857;color:#fff}.docsify-title-mark--info{background:#ecfeff;color:#0e7490}.docsify-title-mark--info:hover,.docsify-title-mark--info:focus{background:#0e7490;color:#fff}.docsify-title-mark--muted{background:#f4f4f5;color:#52525b}.docsify-title-mark--muted:hover,.docsify-title-mark--muted:focus{background:#52525b;color:#fff}';

  function getDocsifyConfig() {
    return global.$docsify || {};
  }

  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getOptions(config) {
    config = typeof config === 'undefined' ? getDocsifyConfig().titleMark : config;

    if (config === false) {
      return { disabled: true };
    }

    if (config === true) {
      config = {};
    }

    if (typeof config === 'string') {
      config = { content: config };
    }

    return Object.assign({}, defaultOptions, config || {});
  }

  function normalizeMark(mark, fallback) {
    if (!mark && !fallback.content) {
      return null;
    }

    if (typeof mark === 'string') {
      mark = { content: mark };
    }

    mark = mark || {};

    return {
      className: mark.className || fallback.className,
      content: mark.content || fallback.content,
      hoverContent: mark.hoverContent || fallback.hoverContent,
      title: mark.title || fallback.title,
      variant: mark.variant || fallback.variant,
    };
  }

  function getTextNodes(element) {
    var walker = global.document.createTreeWalker(
      element,
      global.NodeFilter.SHOW_TEXT,
    );
    var nodes = [];
    var node;

    while ((node = walker.nextNode())) {
      nodes.push(node);
    }

    return nodes;
  }

  function getStoredSyntaxMark(heading) {
    var value = heading.getAttribute(SYNTAX_ATTR);

    if (!value) {
      return null;
    }

    try {
      return JSON.parse(value);
    } catch (error) {
      heading.removeAttribute(SYNTAX_ATTR);
      return null;
    }
  }

  function readSyntaxMark(heading) {
    var nodes = getTextNodes(heading);

    for (var index = nodes.length - 1; index >= 0; index -= 1) {
      var node = nodes[index];
      var match = node.nodeValue.match(MARK_RE);

      if (match) {
        var mark = {
          content: match[1].trim(),
          title: match[2] ? match[2].trim() : '',
          variant: match[3] ? match[3].trim() : '',
        };

        node.nodeValue = node.nodeValue.replace(MARK_RE, '').replace(/\s+$/, '');
        heading.setAttribute(SYNTAX_ATTR, JSON.stringify(mark));

        return mark;
      }
    }

    return getStoredSyntaxMark(heading);
  }

  function findConfiguredMark(heading, options) {
    var id = heading.getAttribute('id') || '';
    var text = heading.textContent.trim();
    var marks = options.marks || {};
    var keys = [id, id ? '#' + id : '', text, text.toLowerCase()];

    for (var index = 0; index < keys.length; index += 1) {
      if (
        keys[index] &&
        Object.prototype.hasOwnProperty.call(marks, keys[index])
      ) {
        return marks[keys[index]];
      }
    }

    return null;
  }

  function getExistingMark(heading) {
    var oldMark = null;

    Array.prototype.some.call(heading.children, function (child) {
      if (child.classList.contains('docsify-title-mark')) {
        oldMark = child;
        return true;
      }

      return false;
    });

    return oldMark;
  }

  function createMarkElement(mark, options) {
    var element = global.document.createElement('span');
    var classes = ['docsify-title-mark'];

    if (mark.variant) {
      classes.push('docsify-title-mark--' + mark.variant);
    }

    if (mark.className) {
      classes.push(mark.className);
    }

    element.className = classes.join(' ');
    element.setAttribute('aria-label', mark.title || mark.content);

    if (mark.title) {
      element.setAttribute('title', mark.title);
    }

    if (mark.hoverContent) {
      element.setAttribute('data-content', mark.content);
      element.setAttribute('data-hover-content', mark.hoverContent);
      element.addEventListener('mouseenter', function () {
        element.innerHTML = options.allowHTML
          ? mark.hoverContent
          : escapeHTML(mark.hoverContent);
      });
      element.addEventListener('mouseleave', function () {
        element.innerHTML = options.allowHTML
          ? mark.content
          : escapeHTML(mark.content);
      });
    }

    element.innerHTML = options.allowHTML ? mark.content : escapeHTML(mark.content);

    return element;
  }

  function injectStyle(options) {
    if (
      options.style === false ||
      global.document.getElementById(STYLE_ID)
    ) {
      return;
    }

    var style = global.document.createElement('style');
    style.id = STYLE_ID;
    style.textContent =
      typeof options.style === 'string' ? options.style : defaultStyle;
    global.document.head.appendChild(style);
  }

  function applyMarks(options) {
    options = getOptions(options);

    if (options.disabled) {
      return;
    }

    var root = global.document.querySelector(options.container) || global.document;
    var headings = root.querySelectorAll(options.selector);

    injectStyle(options);

    Array.prototype.forEach.call(headings, function (heading) {
      var oldMark = getExistingMark(heading);

      if (oldMark) {
        oldMark.parentNode.removeChild(oldMark);
      }

      var syntaxMark = options.syntax ? readSyntaxMark(heading) : null;
      var configuredMark = findConfiguredMark(heading, options);
      var mark = normalizeMark(syntaxMark || configuredMark, options);

      if (!mark || !mark.content) {
        return;
      }

      heading.appendChild(global.document.createTextNode(' '));
      heading.appendChild(createMarkElement(mark, options));
    });
  }

  function cleanSidebarMarks() {
    var links = global.document.querySelectorAll('.sidebar-nav a');

    Array.prototype.forEach.call(links, function (link) {
      link.textContent = link.textContent
        .replace(MARK_RE, '')
        .replace(/\s*\[\]\s*$/, '')
        .trim();
    });
  }

  function install(hook) {
    hook.doneEach(function () {
      cleanSidebarMarks();
      applyMarks();
    });
  }

  var api = {
    install: install,
    applyMarks: applyMarks,
    cleanSidebarMarks: cleanSidebarMarks,
    getOptions: getOptions,
  };

  global.DocsifyTitleMark = api;
  global.$docsify = global.$docsify || {};
  global.$docsify.plugins = [install].concat(global.$docsify.plugins || []);

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
