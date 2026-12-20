# -*- coding: utf-8 -*-
"""Split the combined i18n search index into one index per language.

mkdocs-static-i18n writes every locale into site/search/search_index.json.
With 39 languages that file exceeds GitHub's 100 MB limit, so gh-pages
rejects the deploy. Material loads the index from the site root
(`base` on locale pages points at the site root), so each locale index
keeps the locale prefix in result locations and the theme bundle is
pointed at `<locale>/search/search_index.json`.
"""
from __future__ import annotations

import json
import os
from collections import defaultdict

from mkdocs.plugins import event_priority

GITHUB_FILE_LIMIT = 100 * 1024 * 1024
SEARCH_JSON = 'new URL("search/search_index.json",Or.base)'
SEARCH_JS = 'new URL("search/search_index.js",Or.base)'


def _i18n_config(config):
    plugin = config["plugins"].get("i18n")
    return getattr(plugin, "config", plugin)


def _locale_codes(config):
    i18n = _i18n_config(config)
    languages = []
    default = "en"
    if i18n is None:
        return default, languages
    for lang in i18n.languages:
        locale = lang["locale"] if isinstance(lang, dict) else lang.locale
        is_default = lang.get("default") if isinstance(lang, dict) else getattr(lang, "default", False)
        if is_default:
            default = locale
        else:
            languages.append(locale)
    return default, languages


def _write_index(path, config, docs):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as fh:
        json.dump({"config": config, "docs": docs}, fh, ensure_ascii=False, separators=(",", ":"))
    size = os.path.getsize(path)
    if size >= GITHUB_FILE_LIMIT:
        raise RuntimeError(
            f"{path} is {size} bytes; GitHub rejects files of 100 MB or more"
        )
    return size


def _search_index_expr(filename, locales):
    locale_list = ",".join(json.dumps(code) for code in locales)
    return (
        'new URL((function(){'
        'var b=new URL(Or.base,location.href);'
        'var rest=location.pathname.slice(b.pathname.length).replace(/^\\//,"");'
        'var loc=rest.split("/")[0];'
        f'var locales=[{locale_list}];'
        f'return (locales.indexOf(loc)>=0?loc+"/":"")+"search/search_index.{filename}";'
        '})(),Or.base)'
    )


def _patch_bundles(site_dir, locales):
    assets = os.path.join(site_dir, "assets", "javascripts")
    if not os.path.isdir(assets):
        raise RuntimeError("Material JavaScript bundle directory is missing")
    patched = 0
    for name in os.listdir(assets):
        if not (name.startswith("bundle.") and name.endswith(".min.js")):
            continue
        path = os.path.join(assets, name)
        with open(path, encoding="utf-8") as fh:
            source = fh.read()
        if "locales.indexOf(loc)" in source:
            patched += 1
            continue
        if SEARCH_JSON not in source:
            raise RuntimeError(f"{name} does not load search/search_index.json from the site root")
        source = source.replace(SEARCH_JSON, _search_index_expr("json", locales))
        if SEARCH_JS in source:
            source = source.replace(SEARCH_JS, _search_index_expr("js", locales))
        with open(path, "w", encoding="utf-8", newline="") as fh:
            fh.write(source)
        patched += 1
    if patched == 0:
        raise RuntimeError("No Material bundle was patched for locale search indexes")


def _i18n_still_building(config):
    plugin = config["plugins"].get("i18n")
    return bool(getattr(plugin, "building", False))


@event_priority(-200)
def on_post_build(config, **kwargs):
    # i18n builds each locale with a nested mkdocs build(), which fires
    # on_post_build again. Split only after the combined index is written.
    if _i18n_still_building(config):
        return

    site_dir = config["site_dir"]
    index_path = os.path.join(site_dir, "search", "search_index.json")
    if not os.path.exists(index_path):
        return

    default_locale, locales = _locale_codes(config)
    if not locales:
        return

    with open(index_path, encoding="utf-8") as fh:
        data = json.load(fh)

    grouped = defaultdict(list)
    locale_set = set(locales)
    for doc in data["docs"]:
        location = doc.get("location") or ""
        prefix = location.split("/", 1)[0]
        if prefix in locale_set:
            grouped[prefix].append(doc)
        else:
            grouped[default_locale].append(doc)

    _write_index(index_path, data["config"], grouped[default_locale])
    for locale in locales:
        locale_path = os.path.join(site_dir, locale, "search", "search_index.json")
        _write_index(locale_path, data["config"], grouped[locale])

    _patch_bundles(site_dir, locales)
