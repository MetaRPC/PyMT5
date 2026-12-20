# La famiglia di SDK MetaRPC

> Dove si colloca PyMT5 — e come si abbina al **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) per replicare una strategia tra account.

MetaRPC offre due famiglie di SDK. Condividono la **stessa API key del proprietario**, lo **stesso transport gRPC-over-TLS** verso `*.mrpc.pro`, lo stesso portale [mrpc.pro](https://mrpc.pro/explorer/mt5-client) e lo stesso onboarding demo — ma svolgono lavori diversi.

| Famiglia | Lavoro | Endpoint | SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDK** | operano su **un** account di trading — connect, read, trade, stream | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ varianti MT4) |
| **Copier SDK** | replicano i trade **tra** account (master → follower) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 è un Terminal SDK.** Quando vuoi *replicare* ciò che accade su un account verso altri, ricorri all'SDK **Copier** — in Python è **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Come si relazionano PyMT5 e PyCopier

|  | **PyMT5** (questo SDK) | **PyCopier** |
| --- | --- | --- |
| Ambito | un account | una **coppia** master → follower |
| Fa | `quick_connect`, quotazioni, `buy_market_with_sltp`, stream | `start` · `list` · `pause` · `remove` di un copier |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Ragiona in termini di | tick, posizioni, ordini | dimensionamento del rischio, pause/resume, log di copia |
| Stile | **async** (`await`) | **async** (`await`) |

**Una frase:** PyMT5 è dove i trade vengono *prodotti e osservati* su un account; PyCopier è il modo in cui vengono *distribuiti* ai follower.

Entrambi sono nativi `asyncio`, quindi si inseriscono nello stesso event loop — puoi guidare il master con PyMT5 e aprire un copier con PyCopier dallo stesso `async def main()`.

---

## Come il copier collega gli account

Un copier iscrive **due** account — un `master` e uno `slave` — ognuno descritto da un `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Campo | Significato |
| ----- | ------- |
| `type` | rotta dell'account — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), più varianti `*_MTAPI` / `*_MRPC`. Il deployment deve abilitare la rotta. |
| `user` | login (int) |
| `password` | password dell'account |
| `server` | server / cluster del broker |
| `id` | id di terminale/sessione connesso — **richiesto solo per `CT` / `TL`**; per MT5 lascialo vuoto e il copier si connette tramite credenziali. Se ne passi uno, preservane il formato esatto. |

> In PyCopier **non c'è un helper di bridge GUID** (a differenza di alcuni SDK fratelli). Per MT4/MT5 il copier connette da sé il master e lo slave a partire da `user` / `password` / `server` — **non** gli consegni un handle di sessione PyMT5.

---

## Installa PyCopier

PyCopier è un'**installazione da sorgente** (nessun download separato del runtime), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Poi:

```python
from pycopier import CopierService, StartRequest, Account
```

### La chiave del proprietario (`user_key`)

Il copier si autentica con la tua **API key del proprietario**, passata come `user_key` (inviata come header di metadati gRPC `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` è opzionale e di default vale `user_key`.
- **`TRIAL` non è accettato** dal copier — serve una vera chiave del proprietario (ASCII stampabile, senza spazi). `CopierService.start` con una chiave TRIAL/vuota solleva un `ValueError`, non una reply con `ok=False`.

---

## End-to-end: esegui una strategia sul master, replicala su un follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — TRIAL is NOT accepted by the copier

async def main():
    # 1 · Operate the MASTER account with PyMT5 (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... produce/observe trades on the master as usual, e.g.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Start a copier: MASTER -> FOLLOWER (PyCopier, on copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # or "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # decimal STRING — lots or multiplier
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"avvio del copier fallito: {rep.error}")
    print(f"copier #{rep.copier_id} in esecuzione")

    # 3 · Manage it
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # resume (there is no separate resume() — pause(id, False))
    # await svc.remove(rep.copier_id)       # tear down
    await svc.close()

asyncio.run(main())
```

### La stessa cosa con il builder fluente (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # or .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Le operazioni principali del copier

Tutti i metodi sono **async** e restituiscono semplici oggetti reply:

| Chiamata | Restituisce | Note |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | avvia la copia master → slave; timeout ~180 s |
| `await svc.list()` | `ListReply(ok, copiers, error)` | ogni `CopierSummary` ha `id`, `type`/`user`/`server` di master/slave, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` mette in pausa, `paused=False` riprende |
| `await svc.remove(copier_id)` | `SimpleReply` | rimuove il copier |
| `async for log in svc.stream_trade_logs(copier_id)` | stream `TradeLog` | eventi di copia live |
| `await svc.close()` | — | chiude il canale del client |

### Dimensionamento del rischio (`risk_type`)

| `risk_type` | `risk_value` significa |
| ----------- | ------------------ |
| `LotMultiplier` (default) | moltiplica il lot del master per questo fattore |
| `FixedLot` | apri sempre questo numero di lots sul follower |
| `FixedBalanceMultiplier` | scala in base al rapporto dei saldi (imposta `fixed_master_balance` come denominatore) |

(Esistono altre due policy di dimensionamento ma non sono documentate qui.)

---

## Insidie

- **`start` / `list` / `pause` / `remove` trasformano gli error gRPC in reply con `ok=False`**; gli error di *configurazione* (chiave errata/vuota/TRIAL) sollevano invece eccezioni — gestisci entrambi.
- **Smaltire il client non ferma un copier lato server.** Chiama `remove()` per smantellarne davvero uno; `close()` chiude solo il tuo canale locale.
- **La fatturazione può bloccare un resume** — un `pause(id, False)` può tornare con `ok=False` e un `pause_reason`.
- Il wrapper espone le rotte **principali** (`start` / `list` / `pause` / `remove` + stream dei trade-log), non ogni rotta REST del servizio.

---

### Vedi anche

- **[PyCopier su GitHub](https://github.com/MetaRPC/PyCopier)** — sorgente, esempi (`examples/list.py`, `examples/sizing_preview.py`) e riferimento.
- [Getting Started](./GETTING_STARTED.md) · [Your First Project](./Your_First_Project.md) — il lato PyMT5 (Terminal SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — la tua chiave del proprietario e i proto grezzi.
