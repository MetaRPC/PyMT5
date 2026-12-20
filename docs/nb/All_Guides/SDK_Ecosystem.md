# MetaRPC SDK-familien

> Hvor PyMT5 hører hjemme — og hvordan det henger sammen med **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) for å speile en strategi på tvers av kontoer.

MetaRPC leverer to SDK-familier. De deler **samme eier-API-nøkkel**, **samme gRPC-over-TLS-transport** til `*.mrpc.pro`, samme [mrpc.pro](https://mrpc.pro/explorer/mt5-client)-portal og samme demo-oppstart — men de gjør ulike jobber.

| Familie | Jobb | Endepunkt | SDK-er |
| ------ | --- | -------- | ---- |
| **Terminal-SDK-er** | styr **én** handelskonto — koble til, lese, handle, strømme | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ MT4-varianter) |
| **Copier-SDK-er** | speile handler **mellom** kontoer (master → følgere) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 er en terminal-SDK.** Når du vil *kopiere* det som skjer på én konto over til andre, tar du **Copier**-SDK-et — i Python er det **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Hvordan PyMT5 og PyCopier henger sammen

|  | **PyMT5** (dette SDK-et) | **PyCopier** |
| --- | --- | --- |
| Omfang | én konto | et master → følger-**par** |
| Gjør | `quick_connect`, kurser, `buy_market_with_sltp`, strømmer | `start` · `list` · `pause` · `remove` en copier |
| Endepunkt | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Tenker i | tick, posisjoner, ordrer | risikostørrelse, pause og gjenopptak, kopilogg |
| Stil | **async** (`await`) | **async** (`await`) |

**Én setning:** PyMT5 er der handler *lages og observeres* på en konto; PyCopier er hvordan de *fordeles* til følgere.

Begge er bygget for `asyncio`, så de passer i samme hendelsesløkke — du kan styre masteren med PyMT5 og åpne en copier med PyCopier fra samme `async def main()`.

---

## Hvordan copieren kobler kontoer

En copier tar inn **to** kontoer — en `master` og en `slave` — hver beskrevet av en `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Felt | Betydning |
| ----- | ------- |
| `type` | rute for kontoen — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), pluss varianter `*_MTAPI` / `*_MRPC`. Oppsettet må ha ruten aktivert. |
| `user` | innlogging (int) |
| `password` | kontopassord |
| `server` | broker-server / klynge |
| `id` | id for tilkoblet terminal eller økt — **påkrevd bare for `CT` / `TL`**; for MT5 lar du den stå tom, og copieren kobler til med påloggingsdata. Behold formatet nøyaktig hvis du likevel sender en. |

> PyCopier har **ingen GUID-bro-hjelper** (noen av de andre SDK-ene har en). For MT4/MT5 kobler copieren selv til master og slave ut fra `user` / `password` / `server`. Du sender den ikke et PyMT5-økt-håndtak.

---

## Installer PyCopier

PyCopier installeres **fra kilde** (ingen separat nedlasting av kjøretid), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Deretter:

```python
from pycopier import CopierService, StartRequest, Account
```

### Eiernøkkelen (`user_key`)

Copieren autentiserer med **eier-API-nøkkelen** din, sendt som `user_key` (som gRPC-metadata-headeren `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` er valgfri og faller tilbake til `user_key`.
- **`TRIAL` godtas ikke** av copieren — den trenger en ekte eiernøkkel (utskrivbar ASCII, uten mellomrom). `CopierService.start` med en TRIAL- eller tom nøkkel kaster `ValueError`, ikke et svar med `ok=False`.

---

## Fra ende til ende: kjør en strategi på masteren, speil til en følger

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # eiernøkkel — copieren godtar IKKE TRIAL

async def main():
    # 1 · Styr MASTER-kontoen med PyMT5 (terminal-SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... lag eller observer handler på masteren som vanlig, for eksempel:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Start en copier: MASTER -> FØLGER (PyCopier, på copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # eller "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # desimal-STRENG — lot eller multiplikator
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"start av copier feilet: {rep.error}")
    print(f"copier #{rep.copier_id} kjører")

    # 3 · Administrer den
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # gjenoppta (det finnes ingen egen resume() — pause(id, False))
    # await svc.remove(rep.copier_id)       # ta ned
    await svc.close()

asyncio.run(main())
```

### Det samme med byggeren (`CopierSugar`)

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

## Copierens kjerneoperasjoner

Alle metodene er **async** og returnerer enkle svarobjekter:

| Kall | Returnerer | Merknader |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | starter kopiering master → slave; tidsavbrudd ca. 180 s |
| `await svc.list()` | `ListReply(ok, copiers, error)` | hver `CopierSummary` har `id`, master/slave `type`/`user`/`server`, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` setter pause, `paused=False` gjenopptar |
| `await svc.remove(copier_id)` | `SimpleReply` | fjerner copieren |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog`-strøm | live kopihendelser |
| `await svc.close()` | — | lukker klientkanalen |

### Risikostørrelse (`risk_type`)

| `risk_type` | `risk_value` betyr |
| ----------- | ------------------ |
| `LotMultiplier` (standard) | gang masterens lot med denne faktoren |
| `FixedLot` | åpne alltid så mange lot på følgeren |
| `FixedBalanceMultiplier` | skaler etter forholdet mellom saldoene (sett `fixed_master_balance` som nevner) |

(To ytterligere regler for størrelse finnes, men er ikke dokumentert her.)

---

## Fallgruver

- **`start` / `list` / `pause` / `remove` gjør gRPC-feil om til svar med `ok=False`**; *konfigurasjons*feil (dårlig, tom eller TRIAL-nøkkel) kaster unntak i stedet — håndter begge.
- **Å kaste klienten stopper ikke en copier på serversiden.** Kall `remove()` for å faktisk ta den ned; `close()` lukker bare den lokale kanalen din.
- **Fakturering kan blokkere gjenopptak** — et `pause(id, False)` kan komme tilbake med `ok=False` og en `pause_reason`.
- Wrapperen viser **kjerne**rutene (`start` / `list` / `pause` / `remove` + strøm av handelslogg), ikke hver REST-rute tjenesten har.

---

### Se også

- **[PyCopier på GitHub](https://github.com/MetaRPC/PyCopier)** — kilde, eksempler (`examples/list.py`, `examples/sizing_preview.py`) og referanse.
- [Kom i gang](./GETTING_STARTED.md) · [Ditt første prosjekt](./Your_First_Project.md) — PyMT5-siden (terminal-SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — eiernøkkelen din og de rå protoene.
