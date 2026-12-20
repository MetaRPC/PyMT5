# Ang pamilya ng MetaRPC SDK

> Saan nauukol ang PyMT5 — at paano ito pinapares sa **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) para makopya ang strategy sa iba't ibang account.

May dalawang pamilya ng SDK ang MetaRPC. Pareho silang gumagamit ng **iisang owner API key**, ng **gRPC-over-TLS** papunta sa `*.mrpc.pro`, ng iisang portal sa [mrpc.pro](https://mrpc.pro/explorer/mt5-client), at ng parehong demo onboarding — pero magkaiba ang trabaho.

| Pamilya | Trabaho | Endpoint | Mga SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDKs** | isang trading account — kumonekta, magbasa, mag-trade, mag-stream | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ mga variant ng MT4) |
| **Copier SDKs** | pagkopya ng trade **sa pagitan** ng mga account (master → follower) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**Terminal SDK ang PyMT5.** Kapag gusto mong *i-replicate* ang nangyayari sa isang account patungo sa iba pa, gamitin ang **Copier** SDK — sa Python, iyon ang **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Relasyon ng PyMT5 at PyCopier

|  | **PyMT5** (SDK na ito) | **PyCopier** |
| --- | --- | --- |
| Saklaw | isang account | **pares** na master → follower |
| Ginagawa | `quick_connect`, quotes, `buy_market_with_sltp`, streams | `start` · `list` · `pause` · `remove` ng copier |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Nakatuon sa | tick, position, order | risk sizing, pause/resume, copy logs |
| Estilo | **async** (`await`) | **async** (`await`) |

**Sa isang pangungusap:** Sa PyMT5 *ginagawa at minomonitor* ang mga trade sa isang account; sa PyCopier *ipinapadala* ang mga iyon sa mga follower.

Parehong `asyncio`-native ang dalawa, kaya magkasama sila sa iisang event loop — maaari mong patakbuhin ang master gamit ang PyMT5 at magbukas ng copier gamit ang PyCopier mula sa parehong `async def main()`.

---

## Paano kinokonekta ng copier ang mga account

Magre-register ang copier ng **dalawang** account — `master` at `slave` — na parehong inilalarawan ng `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Field | Kahulugan |
| ----- | ------- |
| `type` | ruta ng account — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), pati mga variant na `*_MTAPI` / `*_MRPC`. Kailangang naka-enable ang ruta sa deployment. |
| `user` | login (int) |
| `password` | password ng account |
| `server` | broker server / cluster |
| `id` | id ng nakakonektang terminal/session — **kailangan lang para sa `CT` / `TL`**; sa MT5 iwanang blanko at kokonekta ang copier gamit ang credentials. Kung ipapasa mo, panatilihin ang eksaktong format. |

> **Walang GUID-bridge helper** sa PyCopier (hindi tulad ng ilang kapatid na SDK). Para sa MT4/MT5, ang copier mismo ang kumokonekta sa master at slave mula sa `user` / `password` / `server` — **hindi** mo ibibigay dito ang PyMT5 session handle.

---

## I-install ang PyCopier

**Source install** ang PyCopier (walang hiwalay na runtime download), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Pagkatapos:

```python
from pycopier import CopierService, StartRequest, Account
```

### Ang owner key (`user_key`)

Nag-a-authenticate ang copier gamit ang iyong **owner API key**, ipinapasa bilang `user_key` (ipinapadala bilang gRPC metadata header na `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- Opsiyonal ang `manager_key`; default nito ang `user_key`.
- **Hindi tinatanggap ng copier ang `TRIAL`** — kailangan ng tunay na owner key (printable ASCII, walang whitespace). Kapag TRIAL o blangkong key ang `CopierService.start`, magta-throw ito ng `ValueError`, hindi `ok=False` na reply.

---

## End-to-end: patakbuhin ang strategy sa master, kopyahin sa follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — HINDI tinatanggap ng copier ang TRIAL

async def main():
    # 1 · Patakbuhin ang MASTER account gamit ang PyMT5 (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... gumawa/obserbahan ang trade sa master gaya ng dati, hal.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Simulan ang copier: MASTER -> FOLLOWER (PyCopier, sa copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # o "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # decimal STRING — lots o multiplier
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

    # 3 · Pamahalaan
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # resume (walang hiwalay na resume() — pause(id, False))
    # await svc.remove(rep.copier_id)       # tanggalin
    await svc.close()

asyncio.run(main())
```

### Parehong flow gamit ang fluent builder (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # o .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Pangunahing operasyon ng copier

Lahat ng method ay **async** at nagbabalik ng simpleng reply object:

| Tawag | Nagbabalik | Tala |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | nagsisimula ng master → slave copy; ~180 s timeout |
| `await svc.list()` | `ListReply(ok, copiers, error)` | bawat `CopierSummary` may `id`, master/slave `type`/`user`/`server`, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` = pause, `paused=False` = resume |
| `await svc.remove(copier_id)` | `SimpleReply` | tinatanggal ang copier |
| `async for log in svc.stream_trade_logs(copier_id)` | stream ng `TradeLog` | live na copy event |
| `await svc.close()` | — | isinasara ang client channel |

### Risk sizing (`risk_type`)

| `risk_type` | ibig sabihin ng `risk_value` |
| ----------- | ------------------ |
| `LotMultiplier` (default) | imultiply ang lot ng master sa factor na ito |
| `FixedLot` | laging buksan ang ganitong dami ng lot sa follower |
| `FixedBalanceMultiplier` | i-scale ayon sa ratio ng balance (gawing denominator ang `fixed_master_balance`) |

(May dalawa pang sizing policy na hindi nakasama sa doc na ito.)

---

## Mga dapat bantayan

- **`start` / `list` / `pause` / `remove` ginagawang `ok=False` reply ang gRPC error**; ang error sa *configuration* (maling/blangko/TRIAL key) ay nagta-throw ng exception — hawakan ang pareho.
- **Hindi tumitigil ang server-side copier kapag na-dispose ang client.** Tawagan ang `remove()` para talagang tanggalin; ang `close()` ay sarado lang ng local channel mo.
- **Maaaring harangan ng billing ang resume** — maaaring bumalik ang `pause(id, False)` na may `ok=False` at `pause_reason`.
- Ipinapakita ng wrapper ang **core** na ruta (`start` / `list` / `pause` / `remove` + trade-log stream), hindi lahat ng REST route ng serbisyo.

---

### Tingnan din

- **[PyCopier sa GitHub](https://github.com/MetaRPC/PyCopier)** — source, halimbawa (`examples/list.py`, `examples/sizing_preview.py`), at reference.
- [Getting Started](./GETTING_STARTED.md) · [Your First Project](./Your_First_Project.md) — panig ng PyMT5 (Terminal SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — owner key mo at mga raw proto.