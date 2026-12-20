# MetaRPC SDK خاندان

> PyMT5 کہاں بیٹھتا ہے — اور **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) کے ساتھ کیسے جوڑتا ہے تاکہ ایک strategy کئی اکاؤنٹس پر عکس ہو۔

MetaRPC دو خاندانوں کے SDK شپ کرتا ہے۔ وہ **ایک ہی owner API key**، **`*.mrpc.pro` پر یکساں gRPC-over-TLS transport**، یکساں [mrpc.pro](https://mrpc.pro/explorer/mt5-client) پورٹل، اور یکساں demo onboarding شیئر کرتے ہیں — مگر کام الگ ہیں۔

| خاندان | کام | Endpoint | SDKs |
| ------ | --- | -------- | ---- |
| **Terminal SDKs** | **ایک** ٹریڈنگ اکاؤنٹ چلانا — connect، read، trade، stream | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ MT4 variants) |
| **Copier SDKs** | اکاؤنٹس کے **درمیان** ٹریڈز کا عکس (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 ایک Terminal SDK ہے۔** جب آپ ایک اکاؤنٹ پر جو ہوتا ہے دوسروں پر *نقل* کرنا چاہیں، **Copier** SDK لیں — Python میں یہ **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`) ہے۔

---

## PyMT5 اور PyCopier کا تعلق

|  | **PyMT5** (یہ SDK) | **PyCopier** |
| --- | --- | --- |
| دائرہ | ایک اکاؤنٹ | master → follower **جوڑا** |
| کرتا ہے | `quick_connect`، quotes، `buy_market_with_sltp`، streams | copier پر `start` · `list` · `pause` · `remove` |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| سوچ | ticks، positions، orders | risk sizing، pause/resume، copy logs |
| انداز | **async** (`await`) | **async** (`await`) |

**ایک جملے میں:** PyMT5 وہ جگہ ہے جہاں اکاؤنٹ پر ٹریڈز *پیدا اور دیکھی* جاتی ہیں؛ PyCopier وہ طریقہ ہے جس سے وہ followers تک *پہنچتی* ہیں۔

دونوں `asyncio`-native ہیں، اسی event loop میں چل سکتے ہیں — ایک ہی `async def main()` سے master PyMT5 سے چلائیں اور PyCopier سے copier کھولیں۔

---

## Copier اکاؤنٹس کیسے جوڑتا ہے

Copier **دو** اکاؤنٹس enroll کرتا ہے — `master` اور `slave` — ہر ایک `pycopier.Account` سے بیان:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| فیلڈ | معنی |
| ----- | ------- |
| `type` | اکاؤنٹ route — `"MT5"`، `"MT4"`، `"CT"` (cTrader)، `"TL"` (TradeLocker)، اور `*_MTAPI` / `*_MRPC` variants۔ deployment میں route فعال ہونا چاہیے۔ |
| `user` | login (int) |
| `password` | اکاؤنٹ password |
| `server` | broker server / cluster |
| `id` | connected terminal/session id — **صرف `CT` / `TL` کے لیے ضروری**؛ MT5 کے لیے خالی چھوڑیں، copier credentials سے connect کرے گا۔ اگر دےیں تو exact format برقرار رکھیں۔ |

> PyCopier میں **GUID-bridge helper نہیں** (کچھ sibling SDKs کے برعکس)۔ MT4/MT5 کے لیے copier خود `user` / `password` / `server` سے master اور slave connect کرتا ہے — آپ PyMT5 session handle **نہیں** دیتے۔

---

## PyCopier انسٹال کریں

PyCopier **source install** ہے (الگ runtime download نہیں)، Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

پھر:

```python
from pycopier import CopierService, StartRequest, Account
```

### Owner key (`user_key`)

Copier آپ کی **owner API key** سے authenticate ہوتا ہے، `user_key` کے طور پر (`apikey` gRPC metadata header):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` اختیاری ہے، default `user_key`۔
- **`TRIAL copier قبول نہیں کرتا** — حقیقی owner key چاہیے (printable ASCII، بغیر whitespace)۔ TRIAL/خالی key پر `CopierService.start` `ValueError` اٹھاتا ہے، `ok=False` reply نہیں۔

---

## سرے سے سرے: master پر strategy، follower پر replicate

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — copier TRIAL قبول نہیں کرتا

async def main():
    # 1 · MASTER اکاؤنٹ PyMT5 سے (Terminal SDK، mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... master پر معمول کی طرح ٹریڈز، مثلاً:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Copier شروع: MASTER -> FOLLOWER (PyCopier، copy.mrpc.pro پر)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # یا "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # decimal STRING — lots یا multiplier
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

    # 3 · manage کریں
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # resume (الگ resume() نہیں — pause(id, False))
    # await svc.remove(rep.copier_id)       # tear down
    await svc.close()

asyncio.run(main())
```

### Fluent builder سے (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # یا .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Copier کی بنیادی operations

تمام methods **async** ہیں اور سادہ reply objects لوٹاتی ہیں:

| Call | واپسی | نوٹس |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | master → slave copying شروع؛ ~180 s timeout |
| `await svc.list()` | `ListReply(ok, copiers, error)` | ہر `CopierSummary` میں `id`، master/slave `type`/`user`/`server`، `risk_type`، `risk_value`، `paused`، `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` pause، `paused=False` resume |
| `await svc.remove(copier_id)` | `SimpleReply` | copier ہٹاتا ہے |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog` stream | live copy events |
| `await svc.close()` | — | client channel بند |

### Risk sizing (`risk_type`)

| `risk_type` | `risk_value` کا مطلب |
| ----------- | ------------------ |
| `LotMultiplier` (default) | master کے lot کو اس factor سے ضرب |
| `FixedLot` | follower پر ہمیشہ اتنے lots |
| `FixedBalanceMultiplier` | balance ratio سے scale (`fixed_master_balance` denominator) |

(دو مزید sizing policies ہیں مگر یہاں document نہیں۔)

---

## نکات

- **`start` / `list` / `pause` / `remove` gRPC errors کو `ok=False` replies میں بدل دیتے ہیں**؛ *configuration* errors (bad/empty/TRIAL key) exception اٹھاتے ہیں — دونوں handle کریں۔
- **Client dispose server-side copier نہیں روکتا۔** واقعی ہٹانے کے لیے `remove()`؛ `close()` صرف local channel بند کرتا ہے۔
- **Billing resume روک سکتی ہے** — `pause(id, False)` `ok=False` اور `pause_reason` دے سکتا ہے۔
- Wrapper **core** routes expose کرتا ہے (`start` / `list` / `pause` / `remove` + trade-log stream)، service کی ہر REST route نہیں۔

---

### مزید دیکھیں

- **[PyCopier on GitHub](https://github.com/MetaRPC/PyCopier)** — source، examples (`examples/list.py`، `examples/sizing_preview.py`)، reference۔
- [شروعات](./GETTING_STARTED.md) · [آپ کا پہلا پروجیکٹ](./Your_First_Project.md) — PyMT5 (Terminal SDK) طرف۔
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — owner key اور خام protos۔