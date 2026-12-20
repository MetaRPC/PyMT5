# 🗺️ PyMT5 projektkort

> Hele projektet som ét annoteret træ, med links. **Links peger på sektions-*oversigter*, aldrig på enkelte metodesider** — åbn en oversigt for at bore ned i dens metoder.

---

## 🧱 De tre lag

PyMT5 er bygget i tre afkoblede lag. Din kode kan træde ind på ethvert niveau.

| Lag | Kilde | Hvad det gør | Oversigt |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Bekvemmelighed oven på Service: risikobaseret størrelse, pris/volumen-normalisering, point-offset-hjælpemetoder, batch-luk/-annuller. | [MT5Sugar-oversigt](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Typet facade: rene signaturer, der returnerer færdige Python-data (ingen rå proto). Det, det meste kode bruger. | [MT5Service-oversigt](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Lavniveau gRPC: proto-anmodning/-svar, connect/session, auto-genforbindelse, streaming. Alt andet bygger på det. | [MT5Account-oversigt](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Din kode  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC-gateway → MT5-terminal
```

---

## 🌳 Repository-træ

- **`PyMT5/`** — repo-rod (eksempler/demoprojekt; selve SDK'et er den importerbare `pymt5`-pakke)
  - **`src/pymt5/`** — pakken, du `import`'er
    - `mt5_service.py` — **Lag 2** kilde → [MT5Service-oversigt](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **Lag 3** kilde → [MT5Sugar-oversigt](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — lavniveau gRPC-lag
    - `mt5_account.py` — **Lag 1** kilde → [MT5Account-oversigt](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, forbindelses- og retry-hjælpemetoder
    - `*_pb2.py` / `*_pb2_grpc.py` — genererede gRPC / protobuf-stubs (den rå kontrakt)
  - **`examples/`** — kørbare demoer (den nummererede menu), startet fra `main.py`
    - `main.py` — interaktiv menu / CLI-runner → [Getting Started](GETTING_STARTED.md)
    - **`0_common/`** — delte hjælpemetoder (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (dine MT5-legitimationsoplysninger) · protobuf-inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account-oversigt](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service-oversigt](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar-oversigt](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategier – oversigt](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — dette dokumentationssite (se kortet nedenfor)
  - **`tests/`** — enhedstests
  - `mkdocs.yml` — konfiguration af docs-site · `.github/workflows/` — CI

---

## 📚 Dokumentationstræ

- **`docs/`**
  - [Hjem](../index.md) — landingsside
  - **`All_Guides/`** — guiderne (Getting Started, Your First Project, Glossary, Sync vs Async, gRPC Streaming, ENUMs, Return Codes, …); gennemse dem i venstre navigation eller på [docs-sitet](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — lavniveau gRPC-dokumentation → [oversigt](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(per-metode-sider indeni)*
  - **`MT5Service/`** — typet facade-dokumentation → [oversigt](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(per-metode-sider indeni)*
  - **`MT5Sugar/`** — bekvemmeligheds-API-dokumentation → [oversigt](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(per-metode-sider indeni)*
  - **`Strategies/`** — de fem orkestratorer → [oversigt](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(per-strategi-sider indeni)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — aktiver & tema

> Mapperne `MT5Account/`, `MT5Service/`, `MT5Sugar/` og `Strategies/` indeholder per-metode- / per-strategi-sider. Dette kort linker bevidst kun til deres **oversigter** — hver oversigt er indekset til sine egne detaljesider.

---

## 🎯 Hvilket lag bør du bruge?

- **De fleste handelsapps → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Risikobaseret størrelse og auto-normalisering beskytter dig mod off-quote- og ugyldig-volumen-afvisninger.
- **Tilpasset udførelse → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Typede kald, når du selv håndterer din størrelse/normalisering.
- **Kontrol på protokolniveau → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Rå proto-strukturer og streams.
