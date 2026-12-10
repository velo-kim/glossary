#!/usr/bin/env python3
"""Structural checks for the MCP primer page.

Usage:
    python3 tools/check.py index.html            # all rules
    python3 tools/check.py --fragment s05.html   # rules 2, 5, 6, 7 only

Exit code 0 and "OK" when every rule passes; otherwise one line per
failure ("rule N: line L: message") and exit code 1.
"""
import json
import os
import re
import sys
from html.parser import HTMLParser

SECTION_IDS = [
    "s1-overview", "s2-architecture", "s3-messages", "s4-discovery",
    "s5-server-features", "s6-mrtr", "s7-utilities", "s8-transport",
    "s9-authorization", "s10-extensions", "s11-security",
    "s12-observability", "s13-migration", "s14-checklist", "s15-references",
]
SRC_EXEMPT = {"s1-overview", "s15-references"}
LEGACY_TERMS = [
    "Mcp-Session-Id", "notifications/initialized", "resources/subscribe",
    "logging/setLevel", "tasks/result", "Last-Event-ID",
]
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
        "meta", "source", "track", "wbr"}
EXTERNAL_ATTRS = {("script", "src"), ("link", "href"), ("img", "src"),
                  ("source", "src"), ("iframe", "src")}


class Checker(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.errors = []
        self.stack = []            # (tag, attrs dict)
        self.ids = {}
        self.hrefs = []            # (line, target)
        self.sections = []
        self.json_buf = None       # collecting text of pre[data-lang=json]
        self.json_line = 0
        self.cur_section = None
        self.h3 = None             # [line, title, has_src]
        self.h3_title_open = False
        self.li = None             # [line, has_norm, has_ref] for checklist li
        self.style_buf = None

    def err(self, rule, line, msg):
        self.errors.append((rule, line, msg))

    def line(self):
        return self.getpos()[0]

    def in_legacy(self):
        for tag, a in self.stack:
            cls = a.get("class", "").split()
            if tag == "aside" and "legacy" in cls:
                return True
            if "data-legacy" in a:
                return True
            if tag == "section" and a.get("id") == "s13-migration":
                return True
        return False

    def close_h3(self):
        if self.h3 and not self.h3[2] and self.cur_section not in SRC_EXEMPT:
            self.err(5, self.h3[0], 'h3 "%s" has no p.src' % self.h3[1].strip())
        self.h3 = None

    def handle_starttag(self, tag, attrs):
        a = {k: (v if v is not None else "") for k, v in attrs}
        cls = a.get("class", "").split()
        line = self.line()

        if "id" in a:
            if a["id"] in self.ids:
                self.err(3, line, "duplicate id #%s (first at line %d)"
                         % (a["id"], self.ids[a["id"]]))
            else:
                self.ids[a["id"]] = line
        if tag == "a" and a.get("href", "").startswith("#"):
            self.hrefs.append((line, a["href"][1:]))
        for t, attr in EXTERNAL_ATTRS:
            if tag == t and re.match(r"(https?:)?//", a.get(attr, "")):
                self.err(4, line, "<%s %s> loads external resource %s"
                         % (tag, attr, a[attr]))
        if "style" in a and re.search(r"url\(\s*['\"]?(https?:)?//", a["style"]):
            self.err(4, line, "inline style loads external resource")

        if tag == "section" and a.get("id") in SECTION_IDS:
            self.close_h3()
            self.sections.append(a["id"])
            self.cur_section = a["id"]
        if tag in ("h2", "h3"):
            self.close_h3()
        if tag == "h3":
            self.h3 = [line, "", False]
            self.h3_title_open = True
        if tag == "p" and "src" in cls and self.h3:
            self.h3[2] = True
        if tag == "pre" and a.get("data-lang") == "json":
            self.json_buf = []
            self.json_line = line
        if tag == "style":
            self.style_buf = []

        if tag == "li" and self.stack:
            ptag, pa = self.stack[-1]
            if ptag == "ul" and "checklist" in pa.get("class", "").split():
                self.li = [line, False, False]
        if self.li:
            if tag == "span" and "norm" in cls:
                self.li[1] = True
            if tag == "a" and "ref" in cls:
                self.li[2] = True

        if tag not in VOID:
            self.stack.append((tag, a))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID and self.stack and self.stack[-1][0] == tag:
            self.stack.pop()

    def handle_endtag(self, tag):
        if tag == "h3":
            self.h3_title_open = False
        if tag == "pre" and self.json_buf is not None:
            text = "".join(self.json_buf)
            try:
                json.loads(text)
            except ValueError as e:
                self.err(2, self.json_line, "invalid JSON: %s" % e)
            self.json_buf = None
        if tag == "style" and self.style_buf is not None:
            check_css("".join(self.style_buf), "<style>", self.errors)
            self.style_buf = None
        if tag == "li" and self.li:
            ptag = self.stack[-2][0] if len(self.stack) >= 2 else ""
            if self.stack and self.stack[-1][0] == "li" and ptag == "ul":
                if not self.li[1]:
                    self.err(7, self.li[0], "checklist item has no span.norm")
                if not self.li[2]:
                    self.err(7, self.li[0], "checklist item has no a.ref")
                self.li = None
        if tag == "section":
            self.close_h3()
        # pop to the matching open tag (tolerates unclosed <p>, <li>, ...)
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        if self.json_buf is not None:
            self.json_buf.append(data)
        if self.style_buf is not None:
            self.style_buf.append(data)
        if self.h3_title_open and self.h3:
            self.h3[1] += data
        if not self.in_legacy():
            for term in LEGACY_TERMS:
                if term in data:
                    self.err(6, self.line(),
                             'legacy term "%s" outside aside.legacy / '
                             '#s13-migration / [data-legacy]' % term)


def check_css(css, name, errors):
    if re.search(r"@import", css):
        errors.append((4, 0, "%s uses @import" % name))
    if re.search(r"url\(\s*['\"]?(https?:)?//", css):
        errors.append((4, 0, "%s loads an external url()" % name))


def main(argv):
    fragment = "--fragment" in argv
    paths = [a for a in argv[1:] if not a.startswith("--")]
    if len(paths) != 1:
        print(__doc__)
        return 2
    path = paths[0]
    with open(path, encoding="utf-8") as f:
        html = f.read()

    c = Checker()
    c.feed(html)
    c.close()
    c.close_h3()
    errors = c.errors

    if fragment:
        errors = [e for e in errors if e[0] in (2, 5, 6, 7)]
    else:
        if c.sections != SECTION_IDS:
            missing = [s for s in SECTION_IDS if s not in c.sections]
            if missing:
                errors.append((1, 0, "missing sections: %s" % ", ".join(missing)))
            else:
                errors.append((1, 0, "sections out of order: %s" % ", ".join(c.sections)))
        for line, target in c.hrefs:
            if target and target not in c.ids:
                errors.append((3, line, "href=#%s has no matching id" % target))
        css_path = os.path.join(os.path.dirname(os.path.abspath(path)),
                                "assets", "style.css")
        if os.path.exists(css_path):
            with open(css_path, encoding="utf-8") as f:
                check_css(f.read(), "assets/style.css", errors)

    if errors:
        for rule, line, msg in sorted(errors):
            print("rule %d: line %d: %s" % (rule, line, msg))
        print("FAILED: %d problem(s)" % len(errors))
        return 1
    print("OK")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
