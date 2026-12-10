/* MCP 개념 정리 — 동작 보강.
   이 파일이 없어도 본문과 목차 링크는 그대로 동작한다. */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var toc = document.getElementById('toc');
  var toggle = document.querySelector('.toc-toggle');
  var nowEl = document.querySelector('.topbar .now');
  var railList = document.getElementById('rail-list');

  /* ---- 좁은 화면 목차 토글 ---- */
  function setToc(open) {
    if (!toc || !toggle) return;
    toc.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (toc && toggle) {
    toggle.addEventListener('click', function () {
      setToc(!toc.classList.contains('open'));
    });
    toc.addEventListener('click', function (e) {
      if (e.target.closest('a')) setToc(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setToc(false);
    });
  }

  /* ---- 현재 절·소절 표시 ---- */
  var tocLinks = {};
  if (toc) {
    toc.querySelectorAll('a[href^="#"]').forEach(function (a) {
      tocLinks[a.getAttribute('href').slice(1)] = a;
    });
  }
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var currentSection = null;
  var railLinks = [];

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function buildRail(section) {
    if (!railList) return;
    railList.textContent = '';
    railLinks = [];
    if (!section) return;
    section.querySelectorAll('h3[id]').forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent;
      li.appendChild(a);
      railList.appendChild(li);
      railLinks.push({ a: a, h: h });
    });
  }

  function lastAbove(items, getEl, line) {
    var found = null;
    for (var i = 0; i < items.length; i++) {
      if (getEl(items[i]).getBoundingClientRect().top <= line) found = items[i];
      else break;
    }
    return found;
  }

  function mark() {
    var line = window.innerHeight * 0.3;
    var sec = lastAbove(sections, function (s) { return s; }, line);
    var id = sec ? sec.id : null;
    if (id !== currentSection) {
      currentSection = id;
      Object.keys(tocLinks).forEach(function (k) {
        if (k === id) tocLinks[k].setAttribute('aria-current', 'true');
        else tocLinks[k].removeAttribute('aria-current');
      });
      buildRail(sec);
      if (nowEl) {
        nowEl.textContent = '';
        if (sec) {
          var h2 = sec.querySelector('h2');
          var b = document.createElement('b');
          b.textContent = pad(sections.indexOf(sec) + 1);
          nowEl.appendChild(b);
          nowEl.appendChild(document.createTextNode(
            h2 ? h2.textContent.replace(/^\s*\d+\.\s*/, '') : ''));
        }
      }
    }
    var sub = lastAbove(railLinks, function (r) { return r.h; }, line);
    railLinks.forEach(function (r) {
      if (r === sub) r.a.setAttribute('aria-current', 'true');
      else r.a.removeAttribute('aria-current');
    });
  }

  if (sections.length) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { mark(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', mark);
    mark();
  }

  /* ---- 화면에 들어올 때 나타나기 ---- */
  var revealEls = document.querySelectorAll('figure.diagram, .table-wrap, main aside');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- 구문 강조 ---- */
  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function span(cls, text) {
    return '<span class="' + cls + '">' + esc(text) + '</span>';
  }
  function highlightJson(src) {
    var re = /("(?:[^"\\\n]|\\.)*")(\s*:)?|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|\b(true|false|null)\b/g;
    var out = '';
    var last = 0;
    var m;
    while ((m = re.exec(src)) !== null) {
      out += esc(src.slice(last, m.index));
      if (m[1] !== undefined) {
        out += span(m[2] ? 'tok-key' : 'tok-str', m[1]) + (m[2] ? esc(m[2]) : '');
      } else if (m[3] !== undefined) {
        out += span('tok-com', m[3]);
      } else if (m[4] !== undefined) {
        out += span('tok-num', m[4]);
      } else {
        out += span('tok-lit', m[5]);
      }
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }
  function highlightHttp(src) {
    var lines = src.split('\n');
    var out = [];
    var inBody = false;
    var body = [];
    function flushBody() {
      if (!body.length) return;
      var text = body.join('\n');
      out.push(/^\s*[{\[]/.test(text) ? highlightJson(text) : esc(text));
      body = [];
    }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (inBody) {
        if (/^(HTTP\/\d|[A-Z]+ \S+ HTTP\/\d)/.test(line)) {
          flushBody();
          inBody = false;
        } else {
          body.push(line);
          continue;
        }
      }
      if (line === '') { inBody = true; out.push(''); continue; }
      var h = /^([A-Za-z0-9\-]+)(:)(.*)$/.exec(line);
      if (h) out.push(span('tok-key', h[1]) + esc(h[2]) + esc(h[3]));
      else out.push(span('tok-lit', line));
    }
    flushBody();
    return out.join('\n');
  }

  /* ---- 코드 블록: 머리줄과 복사 버튼 ---- */
  document.querySelectorAll('pre.code').forEach(function (pre) {
    var code = pre.querySelector('code') || pre;
    var raw = code.textContent;
    var lang = pre.getAttribute('data-lang') || '';
    var title = pre.getAttribute('data-title') || '';

    try {
      if (lang === 'json' || lang === 'jsonc') code.innerHTML = highlightJson(raw);
      else if (lang === 'http') code.innerHTML = highlightHttp(raw);
    } catch (err) {
      code.textContent = raw;
    }

    var wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    var head = document.createElement('div');
    head.className = 'code-head';

    if (title) {
      var t = document.createElement('span');
      t.className = 'code-title';
      t.textContent = title;
      head.appendChild(t);
    }
    var l = document.createElement('span');
    l.className = 'code-lang';
    l.textContent = lang === 'jsonc' ? 'json (생략 있음)' : lang;
    head.appendChild(l);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy';
      btn.textContent = '복사';
      btn.addEventListener('click', function () {
        navigator.clipboard.writeText(raw).then(function () {
          btn.textContent = '복사됨';
          setTimeout(function () { btn.textContent = '복사'; }, 1500);
        }, function () {
          btn.textContent = '복사 실패';
          setTimeout(function () { btn.textContent = '복사'; }, 1500);
        });
      });
      head.appendChild(btn);
    }

    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(head);
    wrap.appendChild(pre);
  });
})();
