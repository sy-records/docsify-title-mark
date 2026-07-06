const assert = require('node:assert/strict');
const test = require('node:test');
const { JSDOM } = require('jsdom');

function loadPlugin(config, html) {
  const dom = new JSDOM(
    html ||
      '<!doctype html><html><head></head><body><main class="markdown-section"></main></body></html>',
  );
  const pluginPath = require.resolve('../src/index.js');

  delete require.cache[pluginPath];

  global.document = dom.window.document;
  global.NodeFilter = dom.window.NodeFilter;
  global.$docsify = {
    titleMark: config,
  };

  return require('../src/index.js');
}

test('registers itself as a docsify plugin', () => {
  loadPlugin();

  assert.equal(typeof global.DocsifyTitleMark.install, 'function');
  assert.equal(global.$docsify.plugins.length, 1);
});

test('adds a mark from markdown heading syntax', () => {
  const plugin = loadPlugin(
    true,
    '<!doctype html><html><head></head><body><main class="markdown-section"><h2>Install [:mark optional|Only for advanced setup|warning]</h2></main></body></html>',
  );

  plugin.applyMarks();

  const heading = document.querySelector('h2');
  const mark = document.querySelector('.docsify-title-mark');

  assert.equal(heading.firstChild.nodeValue, 'Install');
  assert.equal(mark.textContent, 'optional');
  assert.equal(mark.getAttribute('title'), 'Only for advanced setup');
  assert.equal(mark.classList.contains('docsify-title-mark--warning'), true);
});

test('adds a configured mark by heading id', () => {
  const plugin = loadPlugin(
    {
      marks: {
        '#advanced-config': {
          content: 'beta',
          hoverContent: 'Available soon',
          variant: 'info',
        },
      },
    },
    '<!doctype html><html><head></head><body><main class="markdown-section"><h2 id="advanced-config">Advanced config</h2></main></body></html>',
  );

  plugin.applyMarks();

  const mark = document.querySelector('.docsify-title-mark');

  assert.equal(mark.textContent, 'beta');
  assert.equal(mark.getAttribute('data-hover-content'), 'Available soon');
  assert.equal(mark.classList.contains('docsify-title-mark--info'), true);
});

test('keeps syntax marks across repeated renders', () => {
  const plugin = loadPlugin(
    true,
    '<!doctype html><html><head></head><body><main class="markdown-section"><h1>Title [:mark new]</h1></main></body></html>',
  );

  plugin.applyMarks();
  plugin.applyMarks();

  assert.equal(document.querySelectorAll('.docsify-title-mark').length, 1);
  assert.equal(document.querySelector('.docsify-title-mark').textContent, 'new');
});

test('removes title mark syntax leftovers from sidebar links', () => {
  const plugin = loadPlugin(
    true,
    '<!doctype html><html><head></head><body><aside class="sidebar"><nav class="sidebar-nav"><a href="#/usage">Usage []</a><a href="#/api">API [:mark beta|Soon|info]</a></nav></aside><main class="markdown-section"></main></body></html>',
  );

  plugin.cleanSidebarMarks();

  const links = Array.prototype.map.call(
    document.querySelectorAll('.sidebar-nav a'),
    link => link.textContent,
  );

  assert.deepEqual(links, ['Usage', 'API']);
});
