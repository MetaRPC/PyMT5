# -*- coding: utf-8 -*-
"""
Footer previous/next across ALL documentation pages — including the method
reference pages that are intentionally kept OUT of the sidebar nav.

mkdocs-material's navigation.footer chains prev/next strictly by the `nav`
sequence, so pages not listed in `nav` get no arrows. This hook assigns
page.previous_page / page.next_page for every documentation page in a natural
reading order, without adding anything to `nav` (the sidebar stays flat).

Runs after the i18n plugin for each per-locale build, so it is locale-aware:
it orders whatever files that build contains and sets neighbours on them.
"""
import os

# reading order of the top-level sections (locale prefix is ignored)
_SECTION = {"All_Guides": 1, "MT5Account": 2, "MT5Service": 3,
            "MT5Sugar": 4, "Strategies": 5}


def _norm(src):
    return src.replace("\\", "/")


def _rank(src):
    parts = _norm(src).split("/")
    for p in parts:
        if p in _SECTION:
            return _SECTION[p]
    # home / index at the very front
    if parts and parts[-1] == "index.md":
        return 0
    return 9


def _sort_key(f):
    src = _norm(f.src_uri)
    base = os.path.basename(src).lower()
    # overview pages lead their folder
    overview_bias = 0 if "overview" in base else 1
    return (_rank(src), os.path.dirname(src), overview_bias, base)


_seq = []
_idx = {}
_innav = set()


def on_nav(nav, config, files):
    global _seq, _idx, _innav
    docs = list(files.documentation_pages())
    docs.sort(key=_sort_key)
    _seq = docs
    _idx = {f.src_uri: i for i, f in enumerate(docs)}
    # pages already present in the sidebar nav keep their curated nav order
    _innav = {p.file.src_uri for p in nav.pages}
    return nav


def on_page_context(context, page, config, nav):
    src = page.file.src_uri
    # only fill prev/next for pages that are NOT in the sidebar nav
    # (method & per-group overview pages); leave guides / master overviews alone
    if src in _innav:
        return context
    i = _idx.get(src)
    if i is None:
        return context
    if i > 0 and _seq[i - 1].page is not None:
        page.previous_page = _seq[i - 1].page
    if i < len(_seq) - 1 and _seq[i + 1].page is not None:
        page.next_page = _seq[i + 1].page
    return context
