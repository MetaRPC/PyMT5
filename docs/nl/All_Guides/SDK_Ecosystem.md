# De MetaRPC SDK-familie

> Waar PyMT5 zich bevindt — en hoe het samengaat met de **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) om een strategie over accounts heen te spiegelen.

MetaRPC levert twee families van SDK's. Ze delen dezelfde **eigenaar-API-sleutel**, hetzelfde **gRPC-over-TLS-transport** naar `*.mrpc.pro`, hetzelfde [mrpc.pro](https://mrpc.pro/explorer/mt5-client)-portaal en dezelfde demo-onboarding — maar ze doen verschillend werk.

| Familie | Taak | Endpoint | SDK's |
| ------ | --- | -------- | ---- |
| **Terminal-SDK's** | bedien **één** trading-account — verbinden, lezen, traden, streamen | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ MT4-varianten) |
| **Copier-SDK's** | spiegel trades **tussen** accounts (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 is een Terminal SDK.** Wanneer je wilt *repliceren* wat er op één account gebeurt naar andere, grijp dan naar de **Copier** SDK — in Python is dat **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Hoe PyMT5 en PyCopier zich verhouden

|  | **PyMT5** (deze SDK) | **PyCopier** |
| --- | --- | --- |
| Bereik | één account | een master → follower-**paar** |
| Doet | `quick_connect`, koersen, `buy_market_with_sltp`, streams | `start` · `list` · `pause` · `remove` van een copier |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Denkt in | ticks, posities, orders | risicogebaseerde positiegrootte, pauzeren/hervatten, copy-logs |
| Stijl | **async** (`await`) | **async** (`await`) |

**In één zin:** PyMT5 is waar trades worden *geproduceerd en geobserveerd* op een account; PyCopier is hoe ze worden *gedistribueerd* naar followers.

Beide zijn `asyncio`-native, dus ze passen in dezelfde event loop — je kunt de master aansturen met PyMT5 en een copier openen met PyCopier vanuit dezelfde `async def main()`.

---

## Hoe de copier accounts verbindt

Een copier schrijft **twee** accounts in — een `master` en een `slave` — elk beschreven door een `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Veld | Betekenis |
| ----- | ------- |
| `type` | account-route — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), plus `*_MTAPI` / `*_MRPC`-varianten. De deployment moet de route inschakelen. |
| `user` | login (int) |
| `password` | accountwachtwoord |
| `server` | broker-server / cluster |
| `id` | verbonden terminal-/sessie-id — **alleen vereist voor `CT` / `TL`**; voor MT5 laat je het leeg en de copier verbindt op inloggegevens. Behoud het exacte formaat als je er wel een doorgeeft. |

> Er is **geen GUID-bridge-helper** in PyCopier (anders dan bij sommige verwante SDK's). Voor MT4/MT5 verbindt de copier de master en de slave zelf op basis van `user` / `password` / `server` — je geeft het **geen** PyMT5-session-handle.

---

## PyCopier installeren

PyCopier is een **source-install** (geen aparte runtime-download), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Dan:

```python
from pycopier import CopierService, StartRequest, Account
```

### De eigenaarssleutel (`user_key`)

De copier authenticeert met je **eigenaar-API-sleutel**, doorgegeven als `user_key` (verzonden als de `apikey` gRPC-metadata-header):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` is optioneel en valt standaard terug op `user_key`.
- **`TRIAL` wordt niet geaccepteerd** door de copier — het heeft een echte eigenaarssleutel nodig (afdrukbare ASCII, geen witruimte). `CopierService.start` met een TRIAL/lege sleutel werpt een `ValueError`, geen `ok=False`-antwoord.

---

## End-to-end: draai een strategie op de master, repliceer naar een follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # eigenaarssleutel — TRIAL wordt NIET geaccepteerd door de copier

async def main():
    # 1 · Bedien het MASTER-account met PyMT5 (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... produceer/observeer trades op de master zoals gebruikelijk, bijv.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Start een copier: MASTER -> FOLLOWER (PyCopier, op copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # of "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # decimale STRING — lots of multiplier
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier-start mislukt: {rep.error}")
    print(f"copier #{rep.copier_id} draait")

    # 3 · Beheer het
    await svc.pause(rep.copier_id, True)    # pauzeren
    await svc.pause(rep.copier_id, False)   # hervatten (er is geen aparte resume() — pause(id, False))
    # await svc.remove(rep.copier_id)       # afbreken
    await svc.close()

asyncio.run(main())
```

### Hetzelfde met de fluent builder (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # of .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## De kernbewerkingen van de copier

Alle methoden zijn **async** en geven eenvoudige antwoord-objecten terug:

| Aanroep | Geeft terug | Opmerkingen |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | start het kopiëren van master → slave; ~180 s timeout |
| `await svc.list()` | `ListReply(ok, copiers, error)` | elke `CopierSummary` heeft `id`, master/slave `type`/`user`/`server`, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` pauzeert, `paused=False` hervat |
| `await svc.remove(copier_id)` | `SimpleReply` | verwijdert de copier |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog`-stream | live copy-events |
| `await svc.close()` | — | sluit het client-kanaal |

### Risicogebaseerde positiegrootte (`risk_type`)

| `risk_type` | `risk_value` betekent |
| ----------- | ------------------ |
| `LotMultiplier` (standaard) | vermenigvuldig de lot van de master met deze factor |
| `FixedLot` | open altijd dit aantal lots op de follower |
| `FixedBalanceMultiplier` | schaal op basis van de saldoverhouding (stel `fixed_master_balance` in als de noemer) |

(Er bestaan nog twee andere positiegrootte-beleidsregels, maar die worden hier niet gedocumenteerd.)

---

## Valkuilen

- **`start` / `list` / `pause` / `remove` zetten gRPC-errors om in `ok=False`-antwoorden**; *configuratie*-errors (foute/lege/TRIAL-sleutel) werpen in plaats daarvan exceptions — handel beide af.
- **Het weggooien van de client stopt geen server-side copier.** Roep `remove()` aan om er echt een af te breken; `close()` sluit alleen je lokale kanaal.
- **Facturering kan een hervatting blokkeren** — een `pause(id, False)` kan terugkomen met `ok=False` en een `pause_reason`.
- De wrapper stelt de **kern**-routes beschikbaar (`start` / `list` / `pause` / `remove` + trade-log-stream), niet elke REST-route die de service heeft.

---

### Zie ook

- **[PyCopier op GitHub](https://github.com/MetaRPC/PyCopier)** — broncode, voorbeelden (`examples/list.py`, `examples/sizing_preview.py`), en referentie.
- [Aan de slag](./GETTING_STARTED.md) · [Je eerste project](./Your_First_Project.md) — de PyMT5-kant (Terminal SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — je eigenaarssleutel en de ruwe protos.
