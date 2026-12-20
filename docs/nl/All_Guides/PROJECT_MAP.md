# 🗺️ PyMT5-projectkaart

> Het hele project als één geannoteerde boom, met links. **Links wijzen naar de *overzichten* van secties, nooit naar afzonderlijke methodepagina's** — open een overzicht om in te zoomen op de methoden ervan.

---

## 🧱 De drie lagen

PyMT5 is gebouwd in drie ontkoppelde lagen. Je code kan op elk niveau instappen.

| Laag | Bron | Wat het doet | Overzicht |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Gemak bovenop Service: risicogebaseerde positiegrootte, prijs-/volumenormalisatie, point-offset-helpers, batch-sluiten/annuleren. | [MT5Sugar-overzicht](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Getypeerde facade: schone signatures die kant-en-klare Python-data teruggeven (geen ruwe proto). Wat de meeste code gebruikt. | [MT5Service-overzicht](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Low-level gRPC: proto-verzoek/-antwoord, connect/session, automatisch opnieuw verbinden, streaming. Al het andere bouwt erop voort. | [MT5Account-overzicht](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Jouw code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5-terminal
```

---

## 🌳 Repository-boom

- **`PyMT5/`** — root van de repo (voorbeelden/demoproject; de SDK zelf is het importeerbare `pymt5`-pakket)
  - **`src/pymt5/`** — het pakket dat je `import`eert
    - `mt5_service.py` — bron van **Laag 2** → [MT5Service-overzicht](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — bron van **Laag 3** → [MT5Sugar-overzicht](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — low-level gRPC-laag
    - `mt5_account.py` — bron van **Laag 1** → [MT5Account-overzicht](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, connectie- & retry-helpers
    - `*_pb2.py` / `*_pb2_grpc.py` — gegenereerde gRPC-/protobuf-stubs (het ruwe contract)
  - **`examples/`** — uitvoerbare demo's (het genummerde menu), gestart vanuit `main.py`
    - `main.py` — interactief menu / CLI-runner → [Aan de slag](GETTING_STARTED.md)
    - **`0_common/`** — gedeelde helpers (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (je MT5-inloggegevens) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account-overzicht](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service-overzicht](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar-overzicht](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies-overzicht](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — deze documentatiesite (zie de kaart hieronder)
  - **`tests/`** — unit-tests
  - `mkdocs.yml` — configuratie van de docs-site · `.github/workflows/` — CI

---

## 📚 Documentatieboom

- **`docs/`**
  - [Home](../index.md) — landingspagina
  - **`All_Guides/`** — de gidsen (Aan de slag, Je eerste project, Woordenlijst, Sync vs Async, gRPC-streaming, ENUMs, Return codes, …); blader er doorheen in de linkernavigatie of op de [docs-site](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — low-level gRPC-documentatie → [overzicht](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(per-methode-pagina's binnenin)*
  - **`MT5Service/`** — documentatie van de getypeerde facade → [overzicht](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(per-methode-pagina's binnenin)*
  - **`MT5Sugar/`** — documentatie van de convenience-API → [overzicht](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(per-methode-pagina's binnenin)*
  - **`Strategies/`** — de vijf orchestrators → [overzicht](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(per-strategie-pagina's binnenin)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — assets & thema

> De mappen `MT5Account/`, `MT5Service/`, `MT5Sugar/` en `Strategies/` bevatten per-methode- / per-strategie-pagina's. Deze kaart linkt met opzet alleen hun **overzichten** — elk overzicht is de index naar zijn eigen detailpagina's.

---

## 🎯 Welke laag moet je gebruiken?

- **De meeste trading-apps → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Risicogebaseerde positiegrootte en automatische normalisatie beschermen je tegen off-quote- en ongeldig-volume-afwijzingen.
- **Aangepaste uitvoering → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Getypeerde aanroepen wanneer je je eigen positiegrootte/normalisatie beheert.
- **Controle op protocolniveau → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Ruwe proto-structuren en streams.
