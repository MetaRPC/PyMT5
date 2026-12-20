# MetaRPC SDK-familien

> Hvor PyMT5 hører hjemme — og hvordan det parres med **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) for at spejle en strategi på tværs af konti.

MetaRPC leverer to familier af SDK'er. De deler den **samme owner-API-nøgle**, den **samme gRPC-over-TLS-transport** til `*.mrpc.pro`, den samme [mrpc.pro](https://mrpc.pro/explorer/mt5-client)-portal og den samme demo-onboarding — men de udfører forskellige opgaver.

| Familie | Opgave | Endpoint | SDK'er |
| ------ | --- | -------- | ---- |
| **Terminal-SDK'er** | betjener **én** handelskonto — opret forbindelse, læs, handl, stream | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ MT4-varianter) |
| **Copier-SDK'er** | spejler handler **mellem** konti (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 er et Terminal-SDK.** Når du vil *replikere* det, der sker på én konto, til andre, så grib fat i **Copier**-SDK'et — i Python er det **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Hvordan PyMT5 og PyCopier hænger sammen

|  | **PyMT5** (dette SDK) | **PyCopier** |
| --- | --- | --- |
| Omfang | én konto | et master → follower **par** |
| Gør | `quick_connect`, kurser, `buy_market_with_sltp`, streams | `start` · `list` · `pause` · `remove` en copier |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Tænker i | ticks, positioner, ordrer | risikobaseret størrelse, pause/genoptag, kopi-logs |
| Stil | **async** (`await`) | **async** (`await`) |

**Én sætning:** PyMT5 er der, hvor handler *produceres og observeres* på en konto; PyCopier er, hvordan de *distribueres* til followers.

Begge er `asyncio`-native, så de passer ind i den samme event loop — du kan styre master med PyMT5 og åbne en copier med PyCopier fra den samme `async def main()`.

---

## Hvordan copieren forbinder konti

En copier tilmelder **to** konti — en `master` og en `slave` — hver beskrevet af en `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Felt | Betydning |
| ----- | ------- |
| `type` | konto-rute — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), plus `*_MTAPI` / `*_MRPC`-varianter. Deploymentet skal aktivere ruten. |
| `user` | login (int) |
| `password` | kontoens adgangskode |
| `server` | broker-server / cluster |
| `id` | forbundet terminal-/sessions-id — **kun påkrævet for `CT` / `TL`**; for MT5 lad det være tomt, og copieren forbinder via legitimationsoplysninger. Bevar dets præcise format, hvis du angiver et. |

> Der er **ingen GUID-bro-hjælpemetode** i PyCopier (i modsætning til nogle søster-SDK'er). For MT4/MT5 forbinder copieren selv master og slave fra `user` / `password` / `server` — du giver den **ikke** et PyMT5-sessionshandle.

---

## Installér PyCopier

PyCopier er en **kildeinstallation** (ingen separat runtime-download), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Derefter:

```python
from pycopier import CopierService, StartRequest, Account
```

### Owner-nøglen (`user_key`)

Copieren autentificerer med din **owner-API-nøgle**, angivet som `user_key` (sendt som `apikey` gRPC-metadata-headeren):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` er valgfri og har `user_key` som standardværdi.
- **`TRIAL` accepteres ikke** af copieren — den kræver en rigtig owner-nøgle (printbar ASCII, ingen mellemrum). `CopierService.start` på en TRIAL-/tom nøgle rejser en `ValueError`, ikke et `ok=False`-svar.

---

## Ende-til-ende: kør en strategi på master, replikér til en follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner-nøgle — TRIAL accepteres IKKE af copieren

async def main():
    # 1 · Betjen MASTER-kontoen med PyMT5 (Terminal-SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... producér/observér handler på master som sædvanligt, f.eks.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Start en copier: MASTER -> FOLLOWER (PyCopier, på copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # eller "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # decimal-STRING — lots eller multiplikator
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier-start mislykkedes: {rep.error}")
    print(f"copier #{rep.copier_id} kører")

    # 3 · Administrér den
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # genoptag (der er ingen separat resume() — pause(id, False))
    # await svc.remove(rep.copier_id)       # luk den ned
    await svc.close()

asyncio.run(main())
```

### Det samme med den flydende builder (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # eller .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Copierens kerneoperationer

Alle metoder er **async** og returnerer simple svar-objekter:

| Kald | Returnerer | Noter |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | starter master → slave-kopiering; ~180 s timeout |
| `await svc.list()` | `ListReply(ok, copiers, error)` | hver `CopierSummary` har `id`, master/slave `type`/`user`/`server`, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` sætter på pause, `paused=False` genoptager |
| `await svc.remove(copier_id)` | `SimpleReply` | fjerner copieren |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog`-stream | live kopi-hændelser |
| `await svc.close()` | — | lukker klientkanalen |

### Risikobaseret størrelse (`risk_type`)

| `risk_type` | `risk_value` betyder |
| ----------- | ------------------ |
| `LotMultiplier` (standard) | gang masterens lot med denne faktor |
| `FixedLot` | åbn altid så mange lots på followeren |
| `FixedBalanceMultiplier` | skalér efter saldoforhold (sæt `fixed_master_balance` som nævneren) |

(To yderligere størrelses-politikker findes, men er ikke dokumenteret her.)

---

## Faldgruber

- **`start` / `list` / `pause` / `remove` omdanner gRPC-fejl til `ok=False`-svar**; *konfigurations*fejl (forkert/tom/TRIAL-nøgle) rejser i stedet exceptions — håndtér begge.
- **At kassere klienten stopper ikke en copier på serversiden.** Kald `remove()` for faktisk at lukke en ned; `close()` lukker kun din lokale kanal.
- **Fakturering kan blokere en genoptagelse** — en `pause(id, False)` kan komme tilbage med `ok=False` og en `pause_reason`.
- Wrapperen eksponerer **kerne**ruterne (`start` / `list` / `pause` / `remove` + trade-log-stream), ikke hver eneste REST-rute, tjenesten har.

---

### Se også

- **[PyCopier på GitHub](https://github.com/MetaRPC/PyCopier)** — kildekode, eksempler (`examples/list.py`, `examples/sizing_preview.py`) og reference.
- [Getting Started](./GETTING_STARTED.md) · [Your First Project](./Your_First_Project.md) — PyMT5-siden (Terminal-SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — din owner-nøgle og de rå protoer.
