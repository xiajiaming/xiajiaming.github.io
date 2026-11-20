# Translation data and reproducible bundles

The published website is static. It loads one UI dictionary and the current guide dictionary on demand. No translation model, credential, server, or translation API is deployed.

## Files

| Path | Purpose |
| --- | --- |
| `source/ui_zh.json` | Chinese homepage and guide UI strings |
| `source/shell_zh.json` | Additional shell labels and dated price notes; takes precedence over the base UI |
| `source/all_units.json` | Stable guide string IDs mapped to Chinese source text |
| `source/guide_needed.json` | Strings needed by each of the 36 guide pages |
| `source/rich_templates.json` | HTML templates with protected links, images, code, and inline markers |
| `translations/<language>.json` | Editable `ui` and `units` dictionaries |
| `../../assets/i18n/` | Generated bundles committed for static hosting |

Languages: `zh-TW`, `en`, `es`, `ru`, `ja`, `ko`, `fr`, `de`, `pt`. Simplified Chinese is embedded in the HTML and runtime.

## Update a translation

1. Edit the value of an existing string in `translations/<language>.json`.
2. Preserve variable markers such as `{total}`, `{{host}}`, and the rich text markers `[[T0]]`, `[[/T0]]`, `[[C0]]`, `[[I0]]`, `[[B0]]`.
3. Run `python tools/i18n/build.py` from the repository root.
4. Run `python tools/verify_site.py` and `node tools/check-site.mjs`.
5. Preview the affected page and language using a local HTTP server.

`python tools/i18n/build.py --check` verifies the committed bundles without changing files. `--lang en` can be used for a local preview of a single language. Release checks run without `--lang` and require all nine translations.

When changing Chinese content, update the corresponding source dictionary, guide manifest, and all language dictionaries together. New guide content must be represented by a stable source ID. Keep the source text used as a guide dictionary key exactly equal to the text in the HTML guide object.

The builder validates every required key before writing any bundle. It reconstructs rich HTML while preserving original image paths, links, preformatted code, and runtime variables. JavaScript runtime checks also verify that language switching preserves technical fields, functions, route IDs and local progress keys, and that failed downloads can be retried.

## Translation method

The inherited translation work was reused. Remaining prose was translated locally using Meta NLLB-200 distilled 600M; Traditional Chinese uses OpenCC. Microsoft Translator was used for a second translation pass on payment and account setup guides and flagged strings. Selected technical instructions were manually corrected. Domain terminology and large Chinese number units were normalized during preparation. Model files and temporary translation caches are not part of this repository. See [NLLB-200](https://huggingface.co/facebook/nllb-200-distilled-600M) and [OpenCC](https://github.com/BYVoid/OpenCC) for the respective tools and licenses.

These are machine translations with structural checks and representative page review, rather than a claim of sentence-by-sentence human review. Screenshots retain the original language. Prices are dated snapshots and platform requirements can change.
