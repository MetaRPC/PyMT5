# MetaRPC SDK परिवार

> PyMT5 कहाँ आता है — और अलग-अलग accounts में strategy की नकल करने के लिए इसे **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) के साथ कैसे इस्तेमाल करें।

MetaRPC के SDK दो परिवारों में उपलब्ध हैं। दोनों में **एक ही owner API key**, `*.mrpc.pro` के लिए **एक ही gRPC-over-TLS transport**, [mrpc.pro](https://mrpc.pro/explorer/mt5-client) portal और demo account बनाने की एक ही प्रक्रिया है — लेकिन दोनों अलग काम करते हैं।

| परिवार | काम | Endpoint | SDKs |
| ------ | --- | -------- | ---- |
| **Terminal SDKs** | **एक** trading account चलाएँ — connect करें, data पढ़ें, trade करें, stream लें | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ MT4 variants) |
| **Copier SDKs** | accounts के **बीच** trades copy करें (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 एक Terminal SDK है।** एक account की गतिविधियों को दूसरे accounts में *copy* करने के लिए **Copier** SDK इस्तेमाल करें — Python के लिए **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`) है।

---

## PyMT5 और PyCopier का आपस में संबंध

|  | **PyMT5** (यह SDK) | **PyCopier** |
| --- | --- | --- |
| दायरा | एक account | master → follower की **जोड़ी** |
| काम | `quick_connect`, quotes, `buy_market_with_sltp`, streams | copier को `start` · `list` · `pause` · `remove` करें |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| जिन चीज़ों पर काम करता है | ticks, positions, orders | risk sizing, pause/resume, copy logs |
| Style | **async** (`await`) | **async** (`await`) |

**संक्षेप में:** account पर trades *करने और देखने* के लिए PyMT5 है; उन्हें followers तक *पहुँचाने* के लिए PyCopier।

दोनों `asyncio` पर आधारित हैं, इसलिए एक ही event loop में साथ चल सकते हैं — उसी `async def main()` से PyMT5 द्वारा master account manage करें और PyCopier से copier शुरू करें।

---

## Copier accounts से कैसे connect करता है

Copier में **दो** accounts जोड़े जाते हैं — `master` और `slave` — और दोनों को `pycopier.Account` से दर्शाया जाता है:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Field | अर्थ |
| ----- | ------- |
| `type` | account route — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), plus `*_MTAPI` / `*_MRPC` variants. The deployment must enable the route. |
| `user` | login (int) |
| `password` | account का password |
| `server` | broker server / cluster |
| `id` | connected terminal/session id — **केवल `CT` / `TL` के लिए ज़रूरी**; MT5 के लिए इसे खाली छोड़ें, copier credentials से connect करेगा। अगर यह दें, तो इसका format बिल्कुल वैसा ही रखें। |

> PyCopier में **GUID-bridge helper नहीं है** (कुछ अन्य SDKs में ऐसा helper होता है)। MT4/MT5 के लिए copier खुद `user` / `password` / `server` से master और slave से connect करता है — आपको PyMT5 का session handle उसे देने की **ज़रूरत नहीं**।

---

## PyCopier इंस्टॉल करें

PyCopier को **source से इंस्टॉल** किया जाता है (अलग runtime download की ज़रूरत नहीं), Python **3.10+** चाहिए:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Then:

```python
from pycopier import CopierService, StartRequest, Account
```

### Owner key (`user_key`)

Copier, `user_key` के रूप में दी गई आपकी **owner API key** से authenticate करता है (यह `apikey` gRPC metadata header के रूप में भेजी जाती है):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` वैकल्पिक है; default रूप से `user_key` इस्तेमाल होता है।
- Copier **`TRIAL` स्वीकार नहीं करता** — इसे असली owner key चाहिए (printable ASCII, जिसमें whitespace न हो)। TRIAL या खाली key पर `CopierService.start` एक `ValueError` raise करता है, `ok=False` reply नहीं लौटाता।

---

## शुरू से अंत तक: master पर strategy चलाएँ और follower पर copy करें

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — copier, TRIAL key स्वीकार नहीं करता

async def main():
    # 1 · PyMT5 से MASTER account चलाएँ (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... हमेशा की तरह master पर trades करें/देखें, उदाहरण के लिए:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · copier शुरू करें: MASTER -> FOLLOWER (PyCopier, copy.mrpc.pro पर)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # या "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # decimal STRING — lots या multiplier
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier शुरू नहीं हुआ: {rep.error}")
    print(f"copier #{rep.copier_id} चल रहा है")

    # 3 · इसे manage करें
    await svc.pause(rep.copier_id, True)    # pause करें
    await svc.pause(rep.copier_id, False)   # resume करें (अलग resume() method नहीं है — pause(id, False))
    # await svc.remove(rep.copier_id)       # copier हटाएँ
    await svc.close()

asyncio.run(main())
```

### Fluent builder (`CopierSugar`) से यही काम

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

## Copier के मुख्य operations

सभी methods **async** हैं और सरल reply objects लौटाते हैं:

| Call | क्या लौटाता है | विवरण |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | master → slave copying शुरू करता है; ~180 s timeout |
| `await svc.list()` | `ListReply(ok, copiers, error)` | हर `CopierSummary` में `id`, master/slave `type`/`user`/`server`, `risk_type`, `risk_value`, `paused`, `pause_reason` होते हैं |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` पर pause और `paused=False` पर resume करता है |
| `await svc.remove(copier_id)` | `SimpleReply` | copier हटाता है |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog` stream | live copy events |
| `await svc.close()` | — | client channel बंद करता है |

### Risk के अनुसार sizing (`risk_type`)

| `risk_type` | `risk_value` का अर्थ |
| ----------- | ------------------ |
| `LotMultiplier` (default) | master के lot को इस factor से गुणा करें |
| `FixedLot` | follower पर हमेशा इतने lots खोलें |
| `FixedBalanceMultiplier` | balance ratio के अनुसार size तय करें (`fixed_master_balance` को denominator के रूप में set करें) |

(Sizing की दो और policies हैं, लेकिन यहाँ उनका documentation नहीं है।)

---

## ध्यान देने योग्य बातें

- **`start` / `list` / `pause` / `remove` gRPC errors को `ok=False` replies में बदलते हैं**; लेकिन *configuration* errors (गलत/खाली/TRIAL key) exception raise करते हैं — दोनों स्थितियों को handle करें।
- **Client बंद करने से server-side copier नहीं रुकता।** Copier को सच में हटाने के लिए `remove()` call करें; `close()` केवल आपका local channel बंद करता है।
- **Billing के कारण resume रुक सकता है** — `pause(id, False)` से `ok=False` और `pause_reason` मिल सकता है।
- Wrapper में service के सभी REST routes नहीं, केवल **मुख्य** routes (`start` / `list` / `pause` / `remove` और trade-log stream) उपलब्ध हैं।

---

### यह भी देखें

- **[GitHub पर PyCopier](https://github.com/MetaRPC/PyCopier)** — source, examples (`examples/list.py`, `examples/sizing_preview.py`) और reference।
- [शुरुआत करें](./GETTING_STARTED.md) · [आपका पहला प्रोजेक्ट](./Your_First_Project.md) — PyMT5 (Terminal SDK) की जानकारी।
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — आपकी owner key और raw protos।
