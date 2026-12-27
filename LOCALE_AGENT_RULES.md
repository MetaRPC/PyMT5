# PyMT5 — rules for locale translation agents

> **HARD GATE:** No Task/subagent may touch `docs/<locale>/` unless this entire file is pasted into the prompt **and** the first tool call is `Read` on this path. Prompts that only say “follow LOCALE_AGENT_RULES” without pasting = invalid → agent must stop.

**Parent agent MUST:**
1. Open this file and paste its **full text** into every Task / subagent prompt that touches `docs/<locale>/`.
2. Tell the agent: **first action = `Read` this file** (`LOCALE_AGENT_RULES.md` at repo root) before any Write.
3. Name the target locale explicitly (e.g. `hu` / Magyar). One locale per agent.
4. Prefer small scopes (one folder / ≤15 files). Mass “translate the whole tree” agents cause mashups.
5. Prefer self-translate for high-risk locales (`hu` near `cs`/`sk`/`pl`) unless the pasted rules + EN-only source are explicit in the prompt.

If the prompt does not include this document, the agent must **stop** and ask — do not invent process.

---

## MUST
1. **Source = English only** — read `docs/<same-relative-path>` (English tree). Write into `docs/<locale>/<same-relative-path>`.
2. **Edit markdown directly** — use Write/StrReplace on `.md` files. No translation scripts.
3. **Keep unchanged** — code blocks, signatures, API/protobuf/gRPC names, types, file paths, symbol names (`EURUSD`), enum constant names.
4. **Translate** — titles, blurbs, table description columns, tips, pitfalls, narrative comments inside examples.
5. **Natural target language** — polish tone (like a good native tech doc), not raw MT. Keep common trading loanwords when natural (ticket, margin, lot, SL/TP).
6. **Self-translate** — you write the target language yourself from EN meaning. Do not outsource to libraries, HTTP, or another locale file.

## MUST NOT
1. **Do not** use `deep_translator`, `googletrans`, urllib/HTTP calls to Google/Bing/DeepL, or any MT API/library.
2. **Do not** convert from a **sibling locale** (`fa`→`ur`, `id`→`fil`, `cs`→`hu`, `pl`→`hu`, `sk`→`hu`, `hi` Devanagari→Urdu via aksharamukha, etc.). Same script/family ≠ correct language.
3. **Do not** create `scripts/*translate*`, `docs/_tools/*translate*`, `fa_to_*`, `*_to_ur.py`, `cs_to_hu`, batch converters, Google `gtx`/urllib MT, or “safe” MT wrappers.
4. **Do not** report done while pages still have foreign-language mashups or full English stubs (unless the task is scaffold-only).
5. **Do not** copy `docs/cs/`, `docs/pl/`, `docs/sk/`, `docs/de/`, etc. as a base and “scrub” into the target — that produces contamination (already happened: Czech→Hungarian mashup on PROTOBUF).
6. **Do not** leave EN section chrome (`Method Signature`, `Input Parameters`, `See Also`, `Just the essentials`, `Common Pitfalls`) in prose.

## Contamination greps (run before claiming done)

| Risk | Grep examples (non-code prose) |
|------|--------------------------------|
| Persian bleed (esp. into `ur`) | `می‌کند` `می‌شود` `برای ` `اینکه` `فراخوانی` `در صورت` |
| Indonesian bleed (esp. into `tl`/`ms`) | `\byang\b` `\buntuk\b` `Menghitung` `didefinisikan` |
| Czech/Slovak bleed (esp. into `hu`) | `řěůýčšžďťňŘĚŮÝČŠŽĎŤŇ` `který` `procházení` `protože` `také` |
| Leftover English chrome | `Returns ` `Example [0-9]:` `Input Parameters` `Method Signature` `Bottom line:` `Just the essentials` `See Also` |

Fix hits, then re-grep until clean (allowlisted technical English in code/identifiers is OK).

## Hungarian (`hu`) chrome glossary (use consistently)

| EN | HU |
|----|----|
| Method Signature | Metódus szignatúra |
| Input Parameters / Input | Bemeneti paraméterek / Bemenet |
| Return Value / Returns / Output | Visszatérési érték / Visszatér / Kimenet |
| Essentials / Just the essentials | Lényeg |
| What it does | Mit csinál |
| Under the Hood | A motorháztető alatt |
| Call chain | Hívási lánc |
| When to Use | Mikor használd |
| Examples | Példák |
| Common Pitfalls | Gyakori buktatók |
| Solution | Megoldás |
| Pro Tips | Pro tippek |
| See Also / Related | Lásd még / Kapcsolódó |
| Request message | Kérés üzenet |
| Reply message | Válasz üzenet |
| Notes | Megjegyzések |
| Overview | Áttekintés |
| Purpose | Cél |
| Tutorial | Oktatóanyag |

Reference already-good HU pages for tone: `docs/hu/MT5Sugar/1. Connection/ping.md`, `docs/hu/Strategies/Strategies.Master.Overview.md`.

## Khmer (`km`) chrome glossary (use consistently)

Source is English only. Do not borrow Thai, Lao, or Vietnamese. Keep loanwords: ticket, margin, lot, pip, SL/TP, bid, ask, spread, gRPC, protobuf.

| EN | KM |
|----|----|
| Method Signature | ហត្ថលេខាវិធី |
| Input Parameters / Input | ប៉ារ៉ាម៉ែត្របញ្ចូល / បញ្ចូល |
| Return Value / Returns / Output | តម្លៃត្រឡប់ / ត្រឡប់ / លទ្ធផល |
| Essentials / Just the essentials | ចំណុចសំខាន់ |
| What it does | វាធ្វើអ្វី |
| Under the Hood | នៅខាងក្នុង |
| Call chain | ខ្សែហៅ |
| When to Use | ពេលណាគួរប្រើ |
| Examples | ឧទាហរណ៍ |
| Common Pitfalls | កំហុសញឹកញាប់ |
| Solution | ដំណោះស្រាយ |
| Pro Tips | គន្លឹះ |
| See Also / Related | មើលផងដែរ / ពាក់ព័ន្ធ |
| Request message | សារស្នើ |
| Reply message | សារឆ្លើយ |
| Notes | កំណត់សម្គាល់ |
| Overview | ទិដ្ឋភាពទូទៅ |
| Purpose | គោលបំណង |
| Tutorial | មេរៀន |
| Getting Started | ចាប់ផ្តើម |
| Home | ទំព័រដើម |
| Guides | មគ្គុទេសក៍ |

Tone: plain written Khmer for a developer, not royal/news style. Reference after the first good page exists: `docs/km/All_Guides/GETTING_STARTED.md`.

## Locale close-out checklist
- [ ] All scoped `.md` files translated (or explicitly listed as remaining).
- [ ] Contamination + EN-chrome greps clean.
- [ ] Delete any MT helper scripts/logs under `scripts/`.
- [ ] `mkdocs.yml`: `locale` + `nav_translations` (16 keys) if wiring the site.
- [ ] `ux.js` strings if needed; update `1.md` / `LANGUAGES.md` status.
- [ ] RTL locales (`ar`, `fa`, `ur`, `he`): confirm Material/`direction` expectations noted in `1.md`.

## Polish pass (after first translate)
Same rules: EN as meaning reference, **current locale file** as edit target; remove machine tone; unify section labels with an already-good page in that locale (e.g. Sugar `buy_market.md` / `ping.md`).

## Done report format
List every file written. For each: path + one-line confirmation of contamination greps = 0 for this locale. List anything still English — do not claim the folder done if stubs remain.
