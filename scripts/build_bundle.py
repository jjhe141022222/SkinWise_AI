#!/usr/bin/env python3
"""
Deterministic zero-dependency ES-to-IIFE fallback bundler for SkinWise AI.
Wraps each module in a lexical factory closure so `file://` or legacy browsers
run the exact application code without CORS module blocking or scope collisions.
"""

import os
import posixpath
import re

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS_DIR = os.path.join(ROOT_DIR, "js")
OUT_PATH = os.path.join(JS_DIR, "app.bundle.js")

MODULE_ORDER = [
    "icons.js",
    "api_client.js",
    "profile.js",
    "collection.js",
    "live_camera.js",
    "data/ingredients.js",
    "data/interactions.js",
    "data/products.js",
    "encyclopedia.js",
    "comparator.js",
    "analyzer.js",
    "assistant.js",
    "app.js",
]

IMPORT_RE = re.compile(
    r"^\s*import\s*\{([^}]*)\}\s*from\s*['\"]([^'\"]+)['\"]\s*;?",
    re.MULTILINE | re.DOTALL,
)
EXPORT_RE = re.compile(
    r"^export\s+(async\s+function|function|const|class)\s+([A-Za-z_$][A-Za-z0-9_$]*)",
    re.MULTILINE,
)


def resolve_module_id(importer_id: str, spec: str) -> str:
    clean = spec.split("?", 1)[0]
    base_dir = posixpath.dirname(importer_id)
    return posixpath.normpath(posixpath.join(base_dir, clean))


def transform_module(mod_id: str, source: str) -> str:
    def replace_import(m: re.Match) -> str:
        bindings = " ".join(m.group(1).split())
        target_id = resolve_module_id(mod_id, m.group(2))
        return f'const {{ {bindings} }} = __require("{target_id}");'

    transformed = IMPORT_RE.sub(replace_import, source)

    exported_names = []

    def replace_export(m: re.Match) -> str:
        kw = m.group(1)
        name = m.group(2)
        exported_names.append(name)
        return f"{kw} {name}"

    transformed = EXPORT_RE.sub(replace_export, transformed)
    export_lines = "\n".join(f"    __exports.{n} = {n};" for n in exported_names)
    return (
        f'  __define("{mod_id}", function (__exports, __require) {{\n'
        f"{transformed}\n"
        f"{export_lines}\n"
        f"  }});\n"
    )


def build_bundle() -> None:
    chunks = [
        "// Auto-generated fallback bundle from SkinWise AI ES modules.\n",
        "(function () {\n",
        '  "use strict";\n',
        "  const __modules = Object.create(null);\n",
        "  const __cache = Object.create(null);\n",
        "  function __define(id, factory) { __modules[id] = factory; }\n",
        "  function __require(id) {\n",
        "    if (__cache[id]) return __cache[id];\n",
        "    if (!__modules[id]) throw new Error('Missing SkinWise bundle module: ' + id);\n",
        "    const mod = { exports: {} };\n",
        "    __cache[id] = mod.exports;\n",
        "    __modules[id](mod.exports, __require);\n",
        "    return mod.exports;\n",
        "  }\n\n",
    ]

    for mod_id in MODULE_ORDER:
        src_path = os.path.join(JS_DIR, mod_id)
        with open(src_path, "r", encoding="utf-8") as f:
            src = f.read()
        chunks.append(transform_module(mod_id, src))

    chunks.append(
        "\n  try {\n"
        '    __require("app.js");\n'
        "  } catch (err) {\n"
        '    console.error("[SkinWise Bundle Error]", err);\n'
        "  }\n"
        "})();\n"
    )

    with open(OUT_PATH, "w", encoding="utf-8") as f:
        f.write("".join(chunks))

    print(f"Built {OUT_PATH} ({os.path.getsize(OUT_PATH)} bytes) from {len(MODULE_ORDER)} modules.")


if __name__ == "__main__":
    build_bundle()
