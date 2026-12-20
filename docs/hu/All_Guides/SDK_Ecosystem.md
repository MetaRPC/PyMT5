# A MetaRPC SDK-család

> Hol ül a PyMT5 — és hogyan párosul a **Trade Copier**rel ([PyCopier](https://github.com/MetaRPC/PyCopier)), hogy egy stratégia tükröződjön a számlák között.

A MetaRPC két SDK-családot szállít. Ugyanazt az **owner API-kulcsot**, ugyanazt a **gRPC-over-TLS** szállítást a `*.mrpc.pro` felé, ugyanazt a [mrpc.pro](https://mrpc.pro/explorer/mt5-client) portált és ugyanazt a demo onboardingot használják — de más a feladatuk.

| Család | Feladat | Végpont | SDK-k |
| ------ | ------- | ------- | ----- |
| **Terminal SDK-k** | **egy** kereskedési számla működtetése — connect, olvasás, trade, stream | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ MT4 változatok) |
| **Copier SDK-k** | trade-ek tükrözése számlák **között** (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**A PyMT5 Terminal SDK.** Ha azt akarod *replikálni*, ami az egyik számlán történik, a **Copier** SDK kell — Pythonban ez a **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Hogyan viszonyul a PyMT5 és a PyCopier

|  | **PyMT5** (ez az SDK) | **PyCopier** |
| --- | --- | --- |
| Hatáskör | egy számla | master → follower **pár** |
| Mit csinál | `quick_connect`, árak, `buy_market_with_sltp`, streamek | `start` · `list` · `pause` · `remove` egy copierhez |
| Végpont | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Miben gondolkodik | tickek, pozíciók, megbízások | kockázati méretezés, pause/resume, copy logok |
| Stílus | **async** (`await`) | **async** (`await`) |

**Egy mondat:** a PyMT5 az, ahol a trade-ek *előállnak és megfigyelhetők* egy számlán; a PyCopier az, ahogy *elosztódnak* a followerekhez.

Mindkettő `asyncio`-natív, így ugyanabba az event loopba illeszkednek — a mastert PyMT5-tel hajthatod, és ugyanabból az `async def main()`-ből nyithatsz copiert PyCopierrel.

---

## Hogyan köti össze a copier a számlákat

Egy copier **két** számlát vesz fel — `master` és `slave` —, mindegyiket egy `pycopier.Account` írja le:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Mező | Jelentés |
| ---- | -------- |
| `type` | számlaút — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), plusz `*_MTAPI` / `*_MRPC` változatok. A deploymentnek engedélyeznie kell az utat. |
| `user` | login (int) |
| `password` | számla jelszó |
| `server` | bróker szerver / cluster |
| `id` | csatlakoztatott terminál/session id — **csak `CT` / `TL` esetén kötelező**; MT5-nél hagyd üresen, a copier a hitelesítő adatokkal csatlakozik. Ha mégis megadod, őrizd meg a pontos formátumát. |

> A PyCopierben **nincs GUID-bridge helper** (ellentétben egyes testvér SDK-kkal). MT4/MT5 esetén a copier maga csatlakoztatja a mastert és a slave-et a `user` / `password` / `server` alapján — **nem** adod át neki a PyMT5 session handle-jét.

---

## PyCopier telepítése

A PyCopier **forrásból települ** (nincs külön runtime letöltés), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Majd:

```python
from pycopier import CopierService, StartRequest, Account
```

### Az owner kulcs (`user_key`)

A copier az **owner API-kulcsoddal** hitelesít, `user_key`-ként átadva (az `apikey` gRPC metadata headerben megy):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- A `manager_key` opcionális, alapértelmezése a `user_key`.
- A **`TRIAL`-t a copier nem fogadja el** — valódi owner kulcs kell (nyomtatható ASCII, szóköz nélkül). `CopierService.start` TRIAL/üres kulcson `ValueError`-t dob, nem `ok=False` választ.

---

## Végig: stratégia a masteren, másolás a followerre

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
        raise SystemExit(f"copier start failed: {rep.error}")
    print(f"copier #{rep.copier_id} running")

    # 3 · Manage it
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # resume (there is no separate resume() — pause(id, False))
    # await svc.remove(rep.copier_id)       # tear down
    await svc.close()

asyncio.run(main())
```

### Ugyanez a fluent builderrel (`CopierSugar`)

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

## A copier alapműveletei

Minden metódus **async**, és egyszerű reply objektumot ad:

| Hívás | Visszatérés | Megjegyzés |
| ----- | ----------- | ---------- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | elindítja a master → slave másolást; ~180 s timeout |
| `await svc.list()` | `ListReply(ok, copiers, error)` | minden `CopierSummary`-nek van `id`, master/slave `type`/`user`/`server`, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` szüneteltet, `paused=False` folytat |
| `await svc.remove(copier_id)` | `SimpleReply` | eltávolítja a copiert |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog` stream | élő copy események |
| `await svc.close()` | — | bezárja a klienscsatornát |

### Kockázati méretezés (`risk_type`)

| `risk_type` | a `risk_value` jelentése |
| ----------- | ------------------------ |
| `LotMultiplier` (alapértelmezett) | a master lotját ezzel a faktorral szorozza |
| `FixedLot` | a followeren mindig ennyi lotot nyit |
| `FixedBalanceMultiplier` | egyenlegarány szerint skáláz (`fixed_master_balance` a nevező) |

(Két további méretezési politika létezik, de itt nincs dokumentálva.)

---

## Buktatók

- A **`start` / `list` / `pause` / `remove` a gRPC hibákat `ok=False` válaszra fordítja**; a *konfigurációs* hibák (rossz/üres/TRIAL kulcs) kivételt dobnak — kezeld mindkettőt.
- **A kliens dispose-olása nem állítja le a szerveroldali copiert.** Valódi leállításhoz hívd a `remove()`-ot; a `close()` csak a helyi csatornát zárja.
- **A számlázás blokkolhatja a folytatást** — a `pause(id, False)` visszajöhet `ok=False`-szal és `pause_reason`-nel.
- A wrapper a **mag** útvonalakat adja (`start` / `list` / `pause` / `remove` + trade-log stream), nem a szolgáltatás minden REST útját.

---

### Lásd még

- **[PyCopier a GitHubon](https://github.com/MetaRPC/PyCopier)** — forrás, példák (`examples/list.py`, `examples/sizing_preview.py`) és referencia.
- [Első lépések](./GETTING_STARTED.md) · [Az első projekted](./Your_First_Project.md) — a PyMT5 (Terminal SDK) oldal.
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — az owner kulcsod és a nyers protok.
