# 🗺️ PyMT5-Projektkarte

> Das gesamte Projekt als ein annotierter Baum mit Links. **Die Links verweisen auf die *Übersichten* der Abschnitte, niemals auf einzelne Methodenseiten** — öffnen Sie eine Übersicht, um in ihre Methoden einzutauchen.

---

## 🧱 Die drei Schichten

PyMT5 ist in drei entkoppelten Schichten aufgebaut. Ihr Code kann auf jeder Ebene einsteigen.

| Schicht | Quelle | Was sie tut | Übersicht |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Komfort auf Basis von Service: risikobasierte Dimensionierung, Preis-/Volumen-Normalisierung, Helfer für Point-Offsets, Batch-Schließen/-Stornieren. | [MT5Sugar-Übersicht](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Typisierte Fassade: saubere Signaturen, die fertige Python-Daten zurückgeben (kein rohes proto). Was der meiste Code verwendet. | [MT5Service-Übersicht](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Low-Level-gRPC: proto-Anfrage/-Antwort, Connect/Session, automatische Wiederverbindung, Streaming. Alles andere baut darauf auf. | [MT5Account-Übersicht](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Repository-Baum

- **`PyMT5/`** — Repo-Wurzel (Beispiel-/Demo-Projekt; das SDK selbst ist das importierbare `pymt5`-Paket)
  - **`src/pymt5/`** — das Paket, das Sie `import`en
    - `mt5_service.py` — Quelle der **Schicht 2** → [MT5Service-Übersicht](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — Quelle der **Schicht 3** → [MT5Sugar-Übersicht](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — Low-Level-gRPC-Schicht
    - `mt5_account.py` — Quelle der **Schicht 1** → [MT5Account-Übersicht](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, Helfer für Verbindung & Retry
    - `*_pb2.py` / `*_pb2_grpc.py` — generierte gRPC-/protobuf-Stubs (der rohe Vertrag)
  - **`examples/`** — ausführbare Demos (das nummerierte Menü), gestartet aus `main.py`
    - `main.py` — interaktives Menü / CLI-Runner → [Erste Schritte](GETTING_STARTED.md)
    - **`0_common/`** — gemeinsame Helfer (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (Ihre MT5-Zugangsdaten) · Protobuf-Inspector (16) → [Protobuf-Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account-Übersicht](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service-Übersicht](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar-Übersicht](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies-Übersicht](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode-Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — diese Dokumentationsseite (siehe Karte unten)
  - **`tests/`** — Unit-Tests
  - `mkdocs.yml` — Konfiguration der Doku-Seite · `.github/workflows/` — CI

---

## 📚 Dokumentationsbaum

- **`docs/`**
  - [Startseite](../index.md) — Landing-Page
  - **`All_Guides/`** — die Leitfäden (Erste Schritte, Ihr erstes Projekt, Glossar, Sync vs Async, gRPC-Streaming, ENUMs, Rückgabecodes, …); durchsuchen Sie sie in der linken Navigation oder auf der [Doku-Seite](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — Low-Level-gRPC-Doku → [Übersicht](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(Seiten pro Methode darin)*
  - **`MT5Service/`** — Doku der typisierten Fassade → [Übersicht](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(Seiten pro Methode darin)*
  - **`MT5Sugar/`** — Doku der Komfort-API → [Übersicht](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(Seiten pro Methode darin)*
  - **`Strategies/`** — die fünf Orchestratoren → [Übersicht](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(Seiten pro Strategie darin)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — Assets & Theme

> Die Ordner `MT5Account/`, `MT5Service/`, `MT5Sugar/` und `Strategies/` enthalten Seiten pro Methode / pro Strategie. Diese Karte verlinkt per Design nur deren **Übersichten** — jede Übersicht ist der Index zu ihren eigenen Detailseiten.

---

## 🎯 Welche Schicht sollten Sie verwenden?

- **Die meisten Handels-Apps → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Risikobasierte Dimensionierung und Auto-Normalisierung schützen Sie vor Ablehnungen wegen Off-Quote und ungültigem Volumen.
- **Eigene Ausführung → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Typisierte Aufrufe, wenn Sie Ihre eigene Dimensionierung/Normalisierung verwalten.
- **Kontrolle auf Protokollebene → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Rohe proto-Strukturen und Streams.
