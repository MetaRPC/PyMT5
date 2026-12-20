# MetaRPC SDK குடும்பம்

> MetaRPC SDK குடும்பத்தில் PyMT5-இன் பங்கையும், ஒரு கணக்கின் வர்த்தகங்களை மற்ற கணக்குகளுக்கு நகலெடுக்க **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) உடன் அதை எப்படிப் பயன்படுத்தலாம் என்பதையும் இங்கே பார்க்கலாம்.

MetaRPC இரண்டு வகையான SDK-களை வழங்குகிறது. இரண்டிலும் **ஒரே owner API key**, `*.mrpc.pro`-க்கான **ஒரே gRPC-over-TLS transport**, அதே [mrpc.pro](https://mrpc.pro/explorer/mt5-client) portal, அதே demo account தொடக்க முறை ஆகியவை பயன்படுத்தப்படுகின்றன. ஆனால் அவற்றின் பயன்பாடு வேறுபட்டது.

| வகை | பயன்பாடு | Endpoint | SDK-கள் |
| ------ | --- | -------- | ---- |
| **Terminal SDKs** | **ஒரு** trading account-ஐ இயக்குதல் — இணைதல், தகவல் வாசித்தல், வர்த்தகம், streaming | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (MT4 பதிப்புகளும் உள்ளன) |
| **Copier SDKs** | கணக்குகளுக்கு **இடையே** வர்த்தகங்களை நகலெடுத்தல் (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier உள்ளிட்டவை |

**PyMT5 ஒரு Terminal SDK.** ஒரு கணக்கில் நடப்பதை மற்ற கணக்குகளிலும் *நகலெடுக்க* வேண்டுமெனில் **Copier** SDK-ஐப் பயன்படுத்துங்கள். Python-க்கானது **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## PyMT5 மற்றும் PyCopier இடையிலான தொடர்பு

|  | **PyMT5** (இந்த SDK) | **PyCopier** |
| --- | --- | --- |
| வரம்பு | ஒரு கணக்கு | ஒரு முதன்மைக் கணக்கும் ஒரு பின்தொடரும் கணக்கும் |
| செயல்பாடுகள் | `quick_connect`, quote-கள், `buy_market_with_sltp`, stream-கள் | copier-ஐ `start` / `list` / `pause` / `remove` செய்தல் |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| முக்கியத் தரவுகள் | tick-கள், position-கள், order-கள் | risk அடிப்படையிலான அளவு, pause/resume, copy log-கள் |
| முறை | **async** (`await`) | **async** (`await`) |

**சுருக்கமாக:** ஒரு கணக்கில் ஆர்டர் இடவும் வர்த்தகங்களைக் கண்காணிக்கவும் PyMT5 உதவுகிறது. அந்த வர்த்தகங்களைப் பின்தொடரும் கணக்குகளுக்கு நகலெடுக்க PyCopier உதவுகிறது.

இரண்டும் `asyncio` அடிப்படையில் இயங்குவதால் ஒரே event loop-ஐப் பகிர்ந்து கொள்ளலாம். ஒரே `async def main()` செயல்பாட்டிலிருந்து PyMT5 மூலம் முதன்மைக் கணக்கை இயக்கி, PyCopier மூலம் நகலெடுப்பைத் தொடங்கலாம்.

---

## Copier கணக்குகளை எவ்வாறு இணைக்கிறது

Copier-இல் `master`, `slave` என **இரண்டு** account-களைப் பதிவு செய்ய வேண்டும். ஒவ்வொன்றும் `pycopier.Account` மூலம் விவரிக்கப்படுகிறது:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| புலம் | பொருள் |
| ----- | ------- |
| `type` | account route — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), மேலும் `*_MTAPI` / `*_MRPC` வகைகள். பயன்படுத்தும் route deployment-இல் enable செய்யப்பட்டிருக்க வேண்டும். |
| `user` | உள்நுழைவு எண் (`int`) |
| `password` | கணக்கின் கடவுச்சொல் |
| `server` | தரகரின் சேவையகம் அல்லது கிளஸ்டர் |
| `id` | இணைக்கப்பட்ட terminal/session ID — **`CT` / `TL`-க்கு மட்டும் தேவை**; MT5-இல் காலியாக விடுங்கள், copier credentials மூலம் இணையும். ID கொடுத்தால் அதன் format-ஐ மாற்றாமல் வைத்திருக்கவும். |

> சில தொடர்புடைய SDK-களைப் போல PyCopier-இல் **GUID-ஐ இணைக்கும் helper இல்லை**. MT4/MT5-க்கு `user` / `password` / `server` விவரங்களைப் பயன்படுத்தி master, slave account-களை copier தானாகவே இணைக்கும். எனவே PyMT5 session handle-ஐ அதற்கு வழங்க **வேண்டாம்**.

---

## PyCopier நிறுவுதல்

PyCopier-ஐ **source code-இலிருந்து** நிறுவ வேண்டும் (தனியாக runtime பதிவிறக்கம் தேவையில்லை); Python **3.10 அல்லது அதற்கு மேல்** தேவை:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

அதன்பிறகு:

```python
from pycopier import CopierService, StartRequest, Account
```

### உரிமையாளர் key (`user_key`)

Copier-ஐ அணுக, கணக்கின் உரிமையாளருக்குரிய **API key**-ஐ `user_key` வழியாக வழங்குங்கள். gRPC metadata-வில் அது `apikey` header ஆக அனுப்பப்படும்:

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` கட்டாயமில்லை; இயல்பாக `user_key` மதிப்பையே பயன்படுத்தும்.
- Copier **`TRIAL`-ஐ ஏற்காது**. உண்மையான owner key தேவை. அதில் அச்சிடக்கூடிய ASCII எழுத்துகள் மட்டுமே இருக்க வேண்டும். இடைவெளி எழுத்துகளுக்கு அனுமதி இல்லை. `TRIAL` அல்லது காலியான key-உடன் `CopierService.start` அழைத்தால் `ValueError` எழும். `ok=False` response கிடைக்காது.

---

## முதன்மைக் கணக்கில் உத்தியை இயக்கி, பின்தொடரும் கணக்குக்கு நகலெடுத்தல்

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — copier TRIAL-ஐ ஏற்காது

async def main():
    # 1 · PyMT5 மூலம் MASTER account-ஐ இயக்குதல் (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... வழக்கம்போல் master-இல் வர்த்தகங்களைச் செய்தல் அல்லது கண்காணித்தல், எடுத்துக்காட்டாக:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · MASTER-இலிருந்து FOLLOWER-க்கு copier தொடங்குதல் (PyCopier, copy.mrpc.pro வழியாக)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # அல்லது "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # decimal string — lots அல்லது multiplier
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier-ஐத் தொடங்க முடியவில்லை: {rep.error}")
    print(f"copier #{rep.copier_id} இயங்குகிறது")

    # 3 · இதை நிர்வகித்தல்
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # resume (தனியான resume() இல்லை — pause(id, False) பயன்படுத்தவும்)
    # await svc.remove(rep.copier_id)       # copier-ஐ அகற்றுதல்
    await svc.close()

asyncio.run(main())
```

### Fluent builder (`CopierSugar`) வழியாக அதே செயல்முறை

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # அல்லது .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Copier-இன் முக்கிய செயல்பாடுகள்

எல்லா method-களும் **async** முறையில் இயங்கி, எளிய reply object-களைத் திருப்பும்:

| Call | திருப்புவது | குறிப்பு |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | master → slave நகலெடுப்பைத் தொடங்கும்; timeout சுமார் 180 வினாடிகள் |
| `await svc.list()` | `ListReply(ok, copiers, error)` | ஒவ்வொரு `CopierSummary`-இலும் `id`, master/slave `type`/`user`/`server`, `risk_type`, `risk_value`, `paused`, `pause_reason` இருக்கும் |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` எனில் நிறுத்திவைக்கும்; `paused=False` எனில் மீண்டும் தொடங்கும் |
| `await svc.remove(copier_id)` | `SimpleReply` | copier-ஐ நீக்கும் |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog` stream | நகலெடுக்கும் நிகழ்வுகளை நேரடியாகப் பெறும் |
| `await svc.close()` | — | client channel-ஐ மூடும் |

### Risk அடிப்படையிலான அளவு (`risk_type`)

| `risk_type` | `risk_value`-ன் பொருள் |
| ----------- | ------------------ |
| `LotMultiplier` (இயல்புநிலை) | master-இன் lot அளவை இந்த factor-ஆல் பெருக்குதல் |
| `FixedLot` | follower-இல் எப்போதும் குறிப்பிட்ட lot அளவைத் திறத்தல் |
| `FixedBalanceMultiplier` | balance விகிதத்தின்படி அளவை மாற்றுதல் (`fixed_master_balance`-ஐ வகுத்தியாக அமைக்கவும்) |

(மேலும் இரண்டு அளவு நிர்ணய முறைகள் உள்ளன; அவை இங்கு விவரிக்கப்படவில்லை.)

---

## கவனிக்க வேண்டியவை

- **`start` / `list` / `pause` / `remove` ஆகியவை gRPC error-களை `ok=False` reply ஆகத் திருப்பும்.** தவறான அல்லது காலியான key, `TRIAL` போன்ற configuration பிழைகளுக்கு exception எழும். இரண்டையும் கையாளுங்கள்.
- **Client-ஐ மூடினாலும் server-இல் இயங்கும் copier நிற்காது.** Copier-ஐ நிறுத்த `remove()` அழைக்கவும். `close()` உங்கள் உள்ளூர் channel-ஐ மட்டுமே மூடும்.
- **கட்டண நிலுவை காரணமாக மீண்டும் தொடங்க முடியாமல் போகலாம்** — `pause(id, False)` அழைப்பில் `ok=False` மற்றும் `pause_reason` வரக்கூடும்.
- Wrapper, **முக்கிய** route-களை (`start` / `list` / `pause` / `remove` மற்றும் trade-log stream) வழங்குகிறது; service-இன் எல்லா REST route-களையும் வழங்காது.

---

### தொடர்புடைய பக்கங்கள்

- **[GitHub-இல் PyCopier](https://github.com/MetaRPC/PyCopier)** — source code, எடுத்துக்காட்டுகள் (`examples/list.py`, `examples/sizing_preview.py`), reference.
- [தொடங்குதல்](./GETTING_STARTED.md) · [உங்கள் முதல் திட்டம்](./Your_First_Project.md) — PyMT5 (Terminal SDK) பகுதி.
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — owner key மற்றும் raw proto-கள்.
