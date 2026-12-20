# MetaRPC:s SDK-familj

> Var PyMT5 passar in — och hur det paras ihop med **handelskopieraren** ([PyCopier](https://github.com/MetaRPC/PyCopier)) för att spegla en strategi över flera konton.

MetaRPC levererar två familjer av SDK:er. De delar **samma ägar-API-nyckel**, **samma gRPC-över-TLS-transport** till `*.mrpc.pro`, samma [mrpc.pro](https://mrpc.pro/explorer/mt5-client)-portal och samma demo-onboarding — men de gör olika jobb.

| Familj | Jobb | Endpoint | SDK:er |
| ------ | --- | -------- | ---- |
| **Terminal-SDK:er** | hanterar **ett** handelskonto — anslut, läs, handla, strömma | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ MT4-varianter) |
| **Kopierar-SDK:er** | speglar affärer **mellan** konton (master → följare) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 är ett Terminal-SDK.** När du vill *replikera* det som händer på ett konto till andra, ta till **Copier**-SDK:n — i Python är det **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Hur PyMT5 och PyCopier hänger ihop

|  | **PyMT5** (detta SDK) | **PyCopier** |
| --- | --- | --- |
| Omfattning | ett konto | ett **par** master → följare |
| Gör | `quick_connect`, noteringar, `buy_market_with_sltp`, streams | `start` · `list` · `pause` · `remove` av en kopierare |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Tänker i | ticks, positioner, order | riskdimensionering, pausa/återuppta, kopieringsloggar |
| Stil | **async** (`await`) | **async** (`await`) |

**I en mening:** PyMT5 är där affärer *produceras och observeras* på ett konto; PyCopier är hur de *distribueras* till följare.

Båda är `asyncio`-inbyggda, så de passar in i samma händelseloop — du kan driva mastern med PyMT5 och öppna en kopierare med PyCopier från samma `async def main()`.

---

## Hur kopieraren ansluter konton

En kopierare registrerar **två** konton — en `master` och en `slave` — var och en beskriven av en `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Fält | Betydelse |
| ----- | ------- |
| `type` | kontoväg — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), plus varianterna `*_MTAPI` / `*_MRPC`. Distributionen måste aktivera vägen. |
| `user` | login (int) |
| `password` | kontots lösenord |
| `server` | broker-server / kluster |
| `id` | id för ansluten terminal/session — **krävs endast för `CT` / `TL`**; för MT5 lämna det tomt så ansluter kopieraren via inloggningsuppgifterna. Bevara dess exakta format om du ändå anger ett. |

> Det finns **ingen GUID-bryggshjälpare** i PyCopier (till skillnad från vissa syskon-SDK:er). För MT4/MT5 ansluter kopieraren mastern och slaven själv från `user` / `password` / `server` — du lämnar **inte** över ett PyMT5-sessionshandtag till den.

---

## Installera PyCopier

PyCopier är en **källinstallation** (ingen separat runtime-nedladdning), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Sedan:

```python
from pycopier import CopierService, StartRequest, Account
```

### Ägarnyckeln (`user_key`)

Kopieraren autentiserar med din **ägar-API-nyckel**, som skickas som `user_key` (skickas som gRPC-metadataheadern `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` är valfri och får värdet `user_key` som standard.
- **`TRIAL` accepteras inte** av kopieraren — den behöver en riktig ägarnyckel (utskrivbar ASCII, inga blanktecken). `CopierService.start` med en TRIAL-/tom nyckel kastar ett `ValueError`, inte ett `ok=False`-svar.

---

## Från början till slut: kör en strategi på mastern, replikera till en följare

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # ägarnyckel — TRIAL accepteras INTE av kopieraren

async def main():
    # 1 · Hantera MASTER-kontot med PyMT5 (Terminal-SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... producera/observera affärer på mastern som vanligt, t.ex.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Starta en kopierare: MASTER -> FOLLOWER (PyCopier, på copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # eller "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # decimal-STRÄNG — lots eller multiplikator
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"kopieraren kunde inte startas: {rep.error}")
    print(f"kopierare #{rep.copier_id} körs")

    # 3 · Hantera den
    await svc.pause(rep.copier_id, True)    # pausa
    await svc.pause(rep.copier_id, False)   # återuppta (det finns ingen separat resume() — pause(id, False))
    # await svc.remove(rep.copier_id)       # riv ner
    await svc.close()

asyncio.run(main())
```

### Samma sak med den flytande byggaren (`CopierSugar`)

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

## Kopierarens kärnoperationer

Alla metoder är **async** och returnerar enkla svarsobjekt:

| Anrop | Returnerar | Anmärkningar |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | startar kopiering master → slave; ~180 s timeout |
| `await svc.list()` | `ListReply(ok, copiers, error)` | varje `CopierSummary` har `id`, `type`/`user`/`server` för master/slave, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` pausar, `paused=False` återupptar |
| `await svc.remove(copier_id)` | `SimpleReply` | tar bort kopieraren |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog`-stream | kopieringshändelser i realtid |
| `await svc.close()` | — | stänger klientkanalen |

### Riskdimensionering (`risk_type`)

| `risk_type` | `risk_value` betyder |
| ----------- | ------------------ |
| `LotMultiplier` (standard) | multiplicera masterns lot med denna faktor |
| `FixedLot` | öppna alltid så här många lots på följaren |
| `FixedBalanceMultiplier` | skala efter saldoförhållande (ange `fixed_master_balance` som nämnare) |

(Det finns ytterligare två dimensioneringspolicyer men de dokumenteras inte här.)

---

## Fallgropar

- **`start` / `list` / `pause` / `remove` förvandlar gRPC-fel till `ok=False`-svar**; *konfigurationsfel* (felaktig/tom/TRIAL-nyckel) kastar undantag istället — hantera båda.
- **Att göra sig av med klienten stoppar inte en kopierare på serversidan.** Anropa `remove()` för att faktiskt riva ner en; `close()` stänger bara din lokala kanal.
- **Fakturering kan blockera ett återupptagande** — en `pause(id, False)` kan komma tillbaka med `ok=False` och ett `pause_reason`.
- Wrappern exponerar **kärn**-vägarna (`start` / `list` / `pause` / `remove` + trade-log-stream), inte varje REST-väg som tjänsten har.

---

### Se även

- **[PyCopier på GitHub](https://github.com/MetaRPC/PyCopier)** — källkod, exempel (`examples/list.py`, `examples/sizing_preview.py`) och referens.
- [Kom igång](./GETTING_STARTED.md) · [Ditt första projekt](./Your_First_Project.md) — PyMT5-sidan (Terminal-SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — din ägarnyckel och de råa protona.
