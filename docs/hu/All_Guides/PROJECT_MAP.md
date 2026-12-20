# 🗺️ PyMT5 projekt-térkép

> Az egész projekt egy annotált fában, linkekkel. **A linkek a szekció *áttekintéseire* mutatnak, soha nem az egyes metódusoldalakra** — nyiss meg egy áttekintést, és onnan menj a metódusokra.

---

## 🧱 A három réteg

A PyMT5 három szétválasztott rétegből épül. A kódod bármelyik szinten beléphet.

| Réteg | Forrás | Mit csinál | Áttekintés |
| ----- | ------ | ---------- | ---------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Kényelem a Service felett: kockázatalapú méretezés, ár/volumen normalizálás, pont-offset segédek, kötegelt zárás/törlés. | [MT5Sugar áttekintés](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Típusos fachád: tiszta szignatúrák, kész Python adatok (nincs nyers proto). Ezt használja a legtöbb kód. | [MT5Service áttekintés](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Alacsony szintű gRPC: proto kérés/válasz, connect/session, auto-reconnect, streamelés. Minden más erre épül. | [MT5Account áttekintés](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Repository-fa

- **`PyMT5/`** — repo gyökér (examples/demo projekt; maga az SDK az importálható `pymt5` csomag)
  - **`src/pymt5/`** — a csomag, amit `import`-álsz
    - `mt5_service.py` — **2. réteg** forrás → [MT5Service áttekintés](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **3. réteg** forrás → [MT5Sugar áttekintés](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — alacsony szintű gRPC réteg
    - `mt5_account.py` — **1. réteg** forrás → [MT5Account áttekintés](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, kapcsolat- és újrapróbálás-segédek
    - `*_pb2.py` / `*_pb2_grpc.py` — generált gRPC / protobuf stubok (a nyers szerződés)
  - **`examples/`** — futtatható demók (számozott menü), indítás a `main.py`-ból
    - `main.py` — interaktív menü / CLI futtató → [Első lépések](GETTING_STARTED.md)
    - **`0_common/`** — közös segédek (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (MT5 hitelesítő adatok) · protobuf-vizsgáló (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account áttekintés](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service áttekintés](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar áttekintés](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies áttekintés](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — ez a dokumentációs oldal (lásd a térképet lent)
  - **`tests/`** — unit tesztek
  - `mkdocs.yml` — docs site config · `.github/workflows/` — CI

---

## 📚 Dokumentációs fa

- **`docs/`**
  - [Kezdőlap](../index.md) — landoló oldal
  - **`All_Guides/`** — az útmutatók (Első lépések, Az első projekted, Szójegyzék, Sync vs Async, gRPC streamelés, ENUM-ek, visszatérési kódok, …); böngészd a bal navigációban vagy a [docs oldalon](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — alacsony szintű gRPC docs → [áttekintés](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(metódusoldalak belül)*
  - **`MT5Service/`** — típusos fachád docs → [áttekintés](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(metódusoldalak belül)*
  - **`MT5Sugar/`** — kényelmi API docs → [áttekintés](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(metódusoldalak belül)*
  - **`Strategies/`** — az öt orchestrator → [áttekintés](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(stratégiaoldalak belül)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — assetek és téma

> Az `MT5Account/`, `MT5Service/`, `MT5Sugar/` és `Strategies/` mappák metódus- / stratégiaoldalakat tartalmaznak. Ez a térkép szándékosan csak az **áttekintéseiket** linkeli — minden áttekintés a saját részletes oldalainak indexe.

---

## 🎯 Melyik réteget használd?

- **A legtöbb kereskedési app → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** A kockázatalapú méretezés és az auto-normalizálás véd az off-quote és érvénytelen volumen elutasításoktól.
- **Egyedi végrehajtás → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Típusos hívások, ha magad kezeled a méretezést/normalizálást.
- **Protokollszintű kontroll → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Nyers proto struktúrák és streamek.
