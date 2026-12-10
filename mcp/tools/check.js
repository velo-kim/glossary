#!/usr/bin/env node
// Structural checks for the MCP primer page.
//
// Usage (from the repository root):
//     npm run check                                     # same as the line below
//     node mcp/tools/check.js mcp/index.html            # all rules
//     node mcp/tools/check.js --fragment s05.html       # rules 2, 5, 6, 7 only
//
// Exit code 0 and "OK" when every rule passes; otherwise one line per
// failure ("rule N: line L: message") and exit code 1.
//
// Rules
//   1  the 15 sections appear once each, in order
//   2  every pre[data-lang=json] holds valid JSON
//   3  ids are unique and every href="#x" has a matching id
//   4  no external resources (script/link/img/source/iframe, inline style, <style>, assets/style.css)
//   5  every h3 has a p.src before the next h2/h3/section (except s1 and s15)
//   6  legacy terms appear only inside aside.legacy, #s13-migration or [data-legacy]
//   7  every ul.checklist > li has a span.norm and an a.ref
import fs from 'node:fs';
import path from 'node:path';
import { Parser } from 'htmlparser2';

const SECTION_IDS = [
  's1-overview', 's2-architecture', 's3-messages', 's4-discovery',
  's5-server-features', 's6-mrtr', 's7-utilities', 's8-transport',
  's9-authorization', 's10-extensions', 's11-security',
  's12-observability', 's13-migration', 's14-checklist', 's15-references',
];
const SRC_EXEMPT = new Set(['s1-overview', 's15-references']);
const LEGACY_TERMS = [
  'Mcp-Session-Id', 'notifications/initialized', 'resources/subscribe',
  'logging/setLevel', 'tasks/result', 'Last-Event-ID',
];
const EXTERNAL_ATTRS = [['script', 'src'], ['link', 'href'], ['img', 'src'], ['source', 'src'], ['iframe', 'src']];
const EXTERNAL_URL = /^(https?:)?\/\//;
const EXTERNAL_CSS_URL = /url\(\s*['"]?(https?:)?\/\//;
const FRAGMENT_RULES = new Set([2, 5, 6, 7]);

const USAGE = `Usage:
    node mcp/tools/check.js mcp/index.html            # all rules
    node mcp/tools/check.js --fragment s05.html       # rules 2, 5, 6, 7 only`;

const classes = (attrs) => (attrs.class ?? '').split(/\s+/).filter(Boolean);

function checkCss(css, name, errors) {
  if (/@import/.test(css)) errors.push([4, 0, `${name} uses @import`]);
  if (EXTERNAL_CSS_URL.test(css)) errors.push([4, 0, `${name} loads an external url()`]);
}

// Character offset -> 1-based line number.
function lineIndex(text) {
  const starts = [0];
  for (let i = text.indexOf('\n'); i !== -1; i = text.indexOf('\n', i + 1)) starts.push(i + 1);
  return (offset) => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= offset) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  };
}

function scan(html) {
  const lineAt = lineIndex(html);
  const errors = [];
  const err = (rule, line, msg) => errors.push([rule, line, msg]);

  const stack = []; // [tag, attrs]
  const ids = new Map();
  const hrefs = []; // [line, target]
  const sections = [];
  let curSection = null;
  let h3 = null; // { line, title, hasSrc }
  let h3TitleOpen = false;
  let li = null; // { line, hasNorm, hasRef }
  let jsonBuf = null;
  let jsonLine = 0;
  let styleBuf = null;

  const inLegacy = () => stack.some(([tag, a]) =>
    (tag === 'aside' && classes(a).includes('legacy')) ||
    'data-legacy' in a ||
    (tag === 'section' && a.id === 's13-migration'));

  const closeH3 = () => {
    if (h3 && !h3.hasSrc && !SRC_EXEMPT.has(curSection)) err(5, h3.line, `h3 "${h3.title.trim()}" has no p.src`);
    h3 = null;
  };

  // Text arrives in pieces (htmlparser2 splits at entities); handle each run of
  // text as one chunk so a term is never split, and report the line it starts on.
  let text = null;
  let textLine = 0;
  const flushText = () => {
    if (text === null) return;
    const data = text;
    text = null;
    if (jsonBuf !== null) jsonBuf.push(data);
    if (styleBuf !== null) styleBuf.push(data);
    if (h3TitleOpen && h3) h3.title += data;
    if (!inLegacy()) {
      for (const term of LEGACY_TERMS) {
        if (data.includes(term)) {
          err(6, textLine, `legacy term "${term}" outside aside.legacy / #s13-migration / [data-legacy]`);
        }
      }
    }
  };

  const parser = new Parser({
    ontext(data) {
      if (text === null) {
        text = '';
        textLine = lineAt(parser.startIndex);
      }
      text += data;
    },

    onopentag(tag, a) {
      flushText();
      const cls = classes(a);
      const line = lineAt(parser.startIndex);

      if ('id' in a) {
        if (ids.has(a.id)) err(3, line, `duplicate id #${a.id} (first at line ${ids.get(a.id)})`);
        else ids.set(a.id, line);
      }
      if (tag === 'a' && (a.href ?? '').startsWith('#')) hrefs.push([line, a.href.slice(1)]);
      for (const [t, attr] of EXTERNAL_ATTRS) {
        if (tag === t && EXTERNAL_URL.test(a[attr] ?? '')) {
          err(4, line, `<${tag} ${attr}> loads external resource ${a[attr]}`);
        }
      }
      if ('style' in a && EXTERNAL_CSS_URL.test(a.style)) err(4, line, 'inline style loads external resource');

      if (tag === 'section' && SECTION_IDS.includes(a.id)) {
        closeH3();
        sections.push(a.id);
        curSection = a.id;
      }
      if (tag === 'h2' || tag === 'h3') closeH3();
      if (tag === 'h3') {
        h3 = { line, title: '', hasSrc: false };
        h3TitleOpen = true;
      }
      if (tag === 'p' && cls.includes('src') && h3) h3.hasSrc = true;
      if (tag === 'pre' && a['data-lang'] === 'json') {
        jsonBuf = [];
        jsonLine = line;
      }
      if (tag === 'style') styleBuf = [];

      if (tag === 'li' && stack.length) {
        const [ptag, pa] = stack.at(-1);
        if (ptag === 'ul' && classes(pa).includes('checklist')) li = { line, hasNorm: false, hasRef: false };
      }
      if (li) {
        if (tag === 'span' && cls.includes('norm')) li.hasNorm = true;
        if (tag === 'a' && cls.includes('ref')) li.hasRef = true;
      }

      stack.push([tag, a]);
    },

    onclosetag(tag) {
      flushText();
      if (tag === 'h3') h3TitleOpen = false;
      if (tag === 'pre' && jsonBuf !== null) {
        try {
          JSON.parse(jsonBuf.join(''));
        } catch (e) {
          err(2, jsonLine, `invalid JSON: ${e.message}`);
        }
        jsonBuf = null;
      }
      if (tag === 'style' && styleBuf !== null) {
        checkCss(styleBuf.join(''), '<style>', errors);
        styleBuf = null;
      }
      if (tag === 'li' && li) {
        const ptag = stack.length >= 2 ? stack.at(-2)[0] : '';
        if (stack.at(-1)?.[0] === 'li' && ptag === 'ul') {
          if (!li.hasNorm) err(7, li.line, 'checklist item has no span.norm');
          if (!li.hasRef) err(7, li.line, 'checklist item has no a.ref');
          li = null;
        }
      }
      if (tag === 'section') closeH3();
      // pop to the matching open tag
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i][0] === tag) {
          stack.length = i;
          break;
        }
      }
    },
  }, { recognizeSelfClosing: true });

  parser.write(html);
  parser.end();
  flushText();
  closeH3();
  return { errors, sections, ids, hrefs };
}

function main(argv) {
  const fragment = argv.includes('--fragment');
  const paths = argv.filter((a) => !a.startsWith('--'));
  if (paths.length !== 1) {
    console.log(USAGE);
    return 2;
  }
  const file = paths[0];
  const html = fs.readFileSync(file, 'utf8');
  const { errors: found, sections, ids, hrefs } = scan(html);
  let errors = found;

  if (fragment) {
    errors = errors.filter(([rule]) => FRAGMENT_RULES.has(rule));
  } else {
    if (sections.join() !== SECTION_IDS.join()) {
      const missing = SECTION_IDS.filter((s) => !sections.includes(s));
      if (missing.length) errors.push([1, 0, `missing sections: ${missing.join(', ')}`]);
      else errors.push([1, 0, `sections out of order: ${sections.join(', ')}`]);
    }
    for (const [line, target] of hrefs) {
      if (target && !ids.has(target)) errors.push([3, line, `href=#${target} has no matching id`]);
    }
    const cssPath = path.join(path.dirname(path.resolve(file)), 'assets', 'style.css');
    if (fs.existsSync(cssPath)) checkCss(fs.readFileSync(cssPath, 'utf8'), 'assets/style.css', errors);
  }

  if (errors.length) {
    errors.sort((x, y) => x[0] - y[0] || x[1] - y[1] || (x[2] < y[2] ? -1 : x[2] > y[2] ? 1 : 0));
    for (const [rule, line, msg] of errors) console.log(`rule ${rule}: line ${line}: ${msg}`);
    console.log(`FAILED: ${errors.length} problem(s)`);
    return 1;
  }
  console.log('OK');
  return 0;
}

process.exitCode = main(process.argv.slice(2));
