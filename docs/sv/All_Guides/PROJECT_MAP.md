# 🗺️ PyMT5 Projektkarta

> Hela projektet som ett annoterat träd, med länkar. **Länkarna pekar på sektionernas *översikter*, aldrig på enskilda metodsidor** — öppna en översikt för att borra ner i dess metoder.

---

## 🧱 De tre lagren

PyMT5 är byggt i tre frikopplade lager. Din kod kan gå in på vilken nivå som helst.

| Lager | Källa | Vad det gör | Översikt |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Bekvämlighet ovanpå Service: riskbaserad dimensionering, normalisering av pris/volym, hjälpare för punktoffset, batch-stängning/-avbokning. | [MT5Sugar-översikt](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Typad facade: rena signaturer som returnerar färdig Python-data (ingen rå proto). Det som den mesta koden använder. | [MT5Service-översikt](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Lågnivå-gRPC: proto-begäran/-svar, anslutning/session, automatisk återanslutning, streaming. Allt annat bygger på det. | [MT5Account-översikt](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Arkivträd

- **`PyMT5/`** — arkivets rot (exempel/demoprojekt; själva SDK:n är det importerbara `pymt5`-paketet)
  - **`src/pymt5/`** — paketet du `import`erar
    - `mt5_service.py` — källa för **lager 2** → [MT5Service-översikt](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — källa för **lager 3** → [MT5Sugar-översikt](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — lågnivå-gRPC-lagret
    - `mt5_account.py` — källa för **lager 1** → [MT5Account-översikt](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, hjälpare för anslutning och omförsök
    - `*_pb2.py` / `*_pb2_grpc.py` — genererade gRPC-/protobuf-stubbar (det råa kontraktet)
  - **`examples/`** — körbara demos (den numrerade menyn), startade från `main.py`
    - `main.py` — interaktiv meny / CLI-körare → [Kom igång](GETTING_STARTED.md)
    - **`0_common/`** — delade hjälpare (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (dina MT5-inloggningsuppgifter) · protobuf-inspektör (16) → [Protobuf-inspektören](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account-översikt](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service-översikt](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar-översikt](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies-översikt](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode-sandboxen](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — den här dokumentationssajten (se kartan nedan)
  - **`tests/`** — enhetstester
  - `mkdocs.yml` — konfiguration för dokumentationssajten · `.github/workflows/` — CI

---

## 📚 Dokumentationsträd

- **`docs/`**
  - [Hem](../index.md) — startsida
  - **`All_Guides/`** — guiderna (Kom igång, Ditt första projekt, Ordlista, Sync vs Async, gRPC-streaming, ENUMs, Returkoder, …); bläddra bland dem i vänster navigering eller på [dokumentationssajten](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — lågnivå-gRPC-dokumentation → [översikt](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(sidor per metod inuti)*
  - **`MT5Service/`** — dokumentation för den typade facaden → [översikt](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(sidor per metod inuti)*
  - **`MT5Sugar/`** — dokumentation för bekvämlighets-API:et → [översikt](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(sidor per metod inuti)*
  - **`Strategies/`** — de fem orkestrerarna → [översikt](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(sidor per strategi inuti)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — resurser och tema

> Mapparna `MT5Account/`, `MT5Service/`, `MT5Sugar/` och `Strategies/` innehåller sidor per metod/per strategi. Enligt designen länkar den här kartan bara till deras **översikter** — varje översikt är indexet till sina egna detaljsidor.

---

## 🎯 Vilket lager bör du använda?

- **De flesta trading-appar → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Riskdimensionering och automatisk normalisering skyddar dig från avslag på grund av off-quote och ogiltig volym.
- **Anpassad exekvering → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Typade anrop när du själv hanterar din dimensionering/normalisering.
- **Kontroll på protokollnivå → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Råa proto-strukturer och streams.
