# 🗺️ Project Map ng PyMT5

> Buong proyekto bilang isang annotated tree na may mga link. **Ang mga link ay tumuturo sa *overview* ng bawat seksyon, hindi sa indibidwal na method pages** — buksan ang overview para mag-drill down sa mga method.

---

## 🧱 Ang tatlong layer

Tatlong hiwalay na layer ang PyMT5. Puwedeng pumasok ang code mo sa alinmang antas.

| Layer | Source | Ginagawa nito | Overview |
| ----- | ------ | ------------- | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Convenience sa ibabaw ng Service: risk-based sizing, price/volume normalization, point-offset helpers, batch close/cancel. | [MT5Sugar overview](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Typed facade: malinis na signatures na nagbabalik ng handang Python data (walang raw proto). Ito ang karaniwang ginagamit ng karamihan. | [MT5Service overview](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Low-level gRPC: proto request/reply, connect/session, auto-reconnect, streaming. Dito binubuo ang lahat ng iba. | [MT5Account overview](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Ang code mo  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Repository tree

- **`PyMT5/`** — repo root (examples/demo project; ang SDK mismo ay ang importable na package na `pymt5`)
  - **`src/pymt5/`** — ang package na `import` mo
    - `mt5_service.py` — source ng **Layer 2** → [MT5Service overview](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — source ng **Layer 3** → [MT5Sugar overview](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — low-level gRPC layer
    - `mt5_account.py` — source ng **Layer 1** → [MT5Account overview](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, connection & retry helpers
    - `*_pb2.py` / `*_pb2_grpc.py` — generated gRPC / protobuf stubs (raw contract)
  - **`examples/`** — mga runnable demo (numbered menu), inilulunsad mula sa `main.py`
    - `main.py` — interactive menu / CLI runner → [Getting Started](GETTING_STARTED.md)
    - **`0_common/`** — shared helpers (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (MT5 credentials mo) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account overview](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service overview](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar overview](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies overview](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — site ng dokumentasyong ito (tingnan ang map sa ibaba)
  - **`tests/`** — unit tests
  - `mkdocs.yml` — config ng docs site · `.github/workflows/` — CI

---

## 📚 Documentation tree

- **`docs/`**
  - [Home](../index.md) — landing page
  - **`All_Guides/`** — mga gabay (Getting Started, Your First Project, Glossary, Sync vs Async, gRPC Streaming, ENUMs, Return Codes, …); i-browse sa left nav o sa [docs site](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — low-level gRPC docs → [overview](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(per-method pages sa loob)*
  - **`MT5Service/`** — typed facade docs → [overview](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(per-method pages sa loob)*
  - **`MT5Sugar/`** — convenience API docs → [overview](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(per-method pages sa loob)*
  - **`Strategies/`** — limang orchestrator → [overview](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(per-strategy pages sa loob)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — assets & theme

> Ang `MT5Account/`, `MT5Service/`, `MT5Sugar/`, at `Strategies/` ay may per-method / per-strategy pages. Sa disenyo ng map na ito, **overview** lang ang naka-link — bawat overview ang index papunta sa sarili nitong detail pages.

---

## 🎯 Aling layer ang dapat gamitin?

- **Karamihan ng trading apps → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Ang risk sizing at auto-normalization ay nakakatulong laban sa off-quote at invalid-volume rejections.
- **Custom execution → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Typed calls kapag ikaw ang nagmamanage ng sizing/normalization.
- **Kontrol sa protocol level → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Raw proto structures at streams.