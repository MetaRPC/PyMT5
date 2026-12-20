# MetaRPC SDK မိသားစု

> PyMT5 ဘယ်မှာ ရှိသလဲ — ပြီးတော့ **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) နဲ့ တွဲပြီး ဗျူဟာ ကို အကောင့်တွေ အကြား ဘယ်လို ပုံတူကူးသလဲ။

MetaRPC က SDK မိသားစု နှစ်စု ပို့ပါတယ်။ **ပိုင်ရှင် API key အတူတူ**၊ `*.mrpc.pro` ဆီ **TLS ပေါ်က gRPC ပို့ဆောင်မှု အတူတူ**၊ [mrpc.pro](https://mrpc.pro/explorer/mt5-client) ပေါ်တယ် အတူတူ၊ demo စတင်လမ်း အတူတူ — လုပ်ငန်း ကတော့ မတူပါ။

| မိသားစု | လုပ်ငန်း | endpoint | SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDK** | အရောင်းအဝယ် အကောင့် **တစ်ခု** ကို လည်ပတ် — ချိတ်၊ ဖတ်၊ အရောင်းအဝယ်၊ stream | `mt5.mrpc.pro:443` (MT5) | **PyMT5**၊ GoMT5၊ CSharpMT5၊ CppMT5၊ NodeMT5၊ RubyMT5၊ RustMT5 (+ MT4 မျိုးကွဲ) |
| **Copier SDK** | အကောင့်တွေ **အကြား** အရောင်းအဝယ် ကို ပုံတူကူး (master → follower) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier)၊ RubyCopier၊ NodeCopier၊ GoCopier၊ CSharpCopier၊ … |

**PyMT5 က Terminal SDK ပါ။** အကောင့် တစ်ခုပေါ်က ဖြစ်တာ ကို တခြား အကောင့်တွေဆီ *ပုံတူကူး* ချင်ရင် **Copier** SDK ကို ယူပါ — Python မှာ **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`) ပါ။

---

## PyMT5 နဲ့ PyCopier ဘယ်လို ဆက်စပ်သလဲ

|  | **PyMT5** (ဒီ SDK) | **PyCopier** |
| --- | --- | --- |
| နယ်ပယ် | အကောင့် တစ်ခု | master → follower **အစုံ** |
| လုပ်တာ | `quick_connect`၊ ဈေး၊ `buy_market_with_sltp`၊ stream | copier တစ်ခု ကို `start` · `list` · `pause` · `remove` |
| endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| တွေးတဲ့ ယူနစ် | tick၊ position၊ order | အန္တရာယ် အလိုက် အရွယ်၊ ခဏရပ်/ဆက်၊ ကူးမှတ်တမ်း |
| ပုံစံ | **async** (`await`) | **async** (`await`) |

**တစ်ကြောင်းတည်း:** PyMT5 က အကောင့်ပေါ်မှာ အရောင်းအဝယ် ကို *ထုတ်ပြီး စောင့်ကြည့်* တဲ့ နေရာပါ။ PyCopier က အဲဒါတွေကို follower တွေဆီ *ဖြန့်* တဲ့ နည်းပါ။

နှစ်ခုလုံး `asyncio` ပေါ်မှာ ရေးထားလို့ event loop အတူတူ ထဲ ဝင်ပါတယ် — master ကို PyMT5 နဲ့ မောင်းပြီး copier ကို PyCopier နဲ့ `async def main()` အတူတူ ကနေ ဖွင့်နိုင်ပါတယ်။

---

## copier က အကောင့်တွေကို ဘယ်လို ချိတ်ဆက်သလဲ

copier က အကောင့် **နှစ်ခု** ထည့်ပါတယ် — `master` နဲ့ `slave`။ တစ်ခုစီကို `pycopier.Account` နဲ့ ဖော်ပြပါတယ်။

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| field | အဓိပ္ပာယ် |
| ----- | ------- |
| `type` | အကောင့် လမ်းကြောင်း — `"MT5"`၊ `"MT4"`၊ `"CT"` (cTrader)၊ `"TL"` (TradeLocker)၊ ပြီးတော့ `*_MTAPI` / `*_MRPC` မျိုးကွဲ။ deployment မှာ အဲဒီ လမ်းကြောင်း ဖွင့်ထားရပါမယ်။ |
| `user` | login (int) |
| `password` | အကောင့် စကားဝှက် |
| `server` | broker server / cluster |
| `id` | ချိတ်ထားတဲ့ terminal/session id — **`CT` / `TL` အတွက်ပဲ လိုပါတယ်**။ MT5 အတွက် ဗလာ ထားပါ။ copier က အကောင့် အချက်အလက် နဲ့ ကိုယ်တိုင် ချိတ်ပါတယ်။ တစ်ခု ပေးရင် ပုံစံ အတိအကျ ကို မပြောင်းပါနဲ့။ |

> PyCopier မှာ **GUID-bridge helper မရှိပါ** (ညီအစ်ကို SDK တချို့ နဲ့ မတူ)။ MT4/MT5 အတွက် copier က master နဲ့ slave ကို `user` / `password` / `server` ကနေ ကိုယ်တိုင် ချိတ်ပါတယ် — PyMT5 session handle ကို **ပေးစရာ မလိုပါ**။

---

## PyCopier တပ်ဆင်ခြင်း

PyCopier က **ရင်းမြစ် ကနေ တပ်ဆင်ခြင်း** ပါ (runtime ကို သီးခြား ဒေါင်းလုဒ် မလုပ်ရ)။ Python **3.10+**။

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

ပြီးရင်:

```python
from pycopier import CopierService, StartRequest, Account
```

### ပိုင်ရှင် key (`user_key`)

copier က သင့် **ပိုင်ရှင် API key** နဲ့ အထောက်အထား စစ်ပါတယ်။ `user_key` အဖြစ် ပေးပါတယ် (`apikey` gRPC metadata header နဲ့ ပို့ပါတယ်)။

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` က ရွေးချယ်နိုင်ပြီး မပေးရင် `user_key` ကို သုံးပါတယ်။
- copier က **`TRIAL` ကို လက်မခံပါ** — ပိုင်ရှင် key အစစ် လိုပါတယ် (ထုတ်ပြလို့ရတဲ့ ASCII စာလုံး၊ နေရာလွတ် မပါ)။ TRIAL/ဗလာ key ပေါ်မှာ `CopierService.start` က `ok=False` အဖြေ မဟုတ်ဘဲ `ValueError` ပစ်ပါတယ်။

---

## အစအဆုံး: master ပေါ်မှာ ဗျူဟာ မောင်းပြီး follower ဆီ ပုံတူကူး

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # ပိုင်ရှင် key — copier က TRIAL ကို လက်မခံ

async def main():
    # 1 · MASTER အကောင့် ကို PyMT5 နဲ့ မောင်း (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... master ပေါ် အရောင်းအဝယ် ကို ပုံမှန်အတိုင်း လုပ်/ကြည့်၊ ဥပမာ:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · copier စ: MASTER -> FOLLOWER (PyCopier, copy.mrpc.pro ပေါ်)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # သို့မဟုတ် "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # ဒသမ STRING — lot သို့မဟုတ် multiplier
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
    print(f"copier #{rep.copier_id} မောင်းနေတယ်")

    # 3 · စီမံ
    await svc.pause(rep.copier_id, True)    # ခဏရပ်
    await svc.pause(rep.copier_id, False)   # ပြန်မောင်း (resume() သီးသန့် မရှိ — pause(id, False))
    # await svc.remove(rep.copier_id)       # ဖျက်
    await svc.close()

asyncio.run(main())
```

### fluent builder နဲ့ အတူတူ (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # သို့မဟုတ် .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## copier ရဲ့ အဓိက လုပ်ဆောင်ချက်

မက်သဒ် အားလုံး **async** ဖြစ်ပြီး ရိုးရှင်းတဲ့ အဖြေ object ပြန်ပေးပါတယ်။

| ခေါ်ဆိုမှု | ပြန်လာတဲ့ တန်ဖိုး | မှတ်ချက် |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | master → slave ကူးခြင်း စပါတယ်။ timeout ၁၈၀ စက္ကန့် ဝန်းကျင် |
| `await svc.list()` | `ListReply(ok, copiers, error)` | `CopierSummary` တစ်ခုစီမှာ `id`၊ master/slave ရဲ့ `type`/`user`/`server`၊ `risk_type`၊ `risk_value`၊ `paused`၊ `pause_reason` ပါပါတယ် |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` က ခဏရပ်၊ `paused=False` က ဆက်ပါတယ် |
| `await svc.remove(copier_id)` | `SimpleReply` | copier ကို ဖယ်ပါတယ် |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog` stream | ချက်ချင်း ရောက်လာတဲ့ ကူးဖြစ်ရပ် |
| `await svc.close()` | — | client channel ကို ပိတ်ပါတယ် |

### အန္တရာယ် အလိုက် အရွယ် (`risk_type`)

| `risk_type` | `risk_value` အဓိပ္ပာယ် |
| ----------- | ------------------ |
| `LotMultiplier` (မူလ) | master ရဲ့ lot ကို ဒီ ဆတိုးကိန်း နဲ့ မြှောက်ပါ |
| `FixedLot` | follower ပေါ်မှာ ဒီ lot အရေအတွက် ကို အမြဲ ဖွင့်ပါ |
| `FixedBalanceMultiplier` | လက်ကျန် အချိုးနဲ့ ချိန်ပါ (`fixed_master_balance` ကို ပိုင်းခြေ အဖြစ် ထားပါ) |

(အရွယ် မူဝါဒ နောက်ထပ် နှစ်ခု ရှိပါတယ်။ ဒီမှာ မရေးထားပါ။)

---

## သတိထားရမယ့် အချက်

- **`start` / `list` / `pause` / `remove` က gRPC အမှား ကို `ok=False` အဖြေ အဖြစ် ပြောင်းပါတယ်**။ *ပြင်ဆင်ချက်* အမှား (key မမှန်/ဗလာ/TRIAL) ကတော့ ခြွင်းချက် ပစ်ပါတယ် — နှစ်မျိုးလုံး ကိုင်ပါ။
- **client ကို ဖျက်ပစ်ရုံနဲ့ server ဘက်က copier မရပ်ပါ။** တကယ် ဖျက်ချင်ရင် `remove()` ခေါ်ပါ။ `close()` က သင့် ဒေသတွင်း channel ကိုပဲ ပိတ်ပါတယ်။
- **ငွေတောင်းခံမှု က ဆက်ခြင်း ကို တားနိုင်ပါတယ်** — `pause(id, False)` က `ok=False` နဲ့ `pause_reason` ပြန်လာနိုင်ပါတယ်။
- wrapper က **အဓိက** လမ်းကြောင်း (`start` / `list` / `pause` / `remove` + အရောင်းအဝယ် မှတ်တမ်း stream) ကိုပဲ ဖော်ပါတယ်။ service မှာ ရှိတဲ့ REST လမ်းကြောင်း အားလုံး မဟုတ်ပါ။

---

### နောက်ထပ် ကြည့်ရန်

- **[GitHub ပေါ်က PyCopier](https://github.com/MetaRPC/PyCopier)** — ရင်းမြစ်၊ ဥပမာ (`examples/list.py`၊ `examples/sizing_preview.py`) နဲ့ ကိုးကားချက်။
- [စတင်အသုံးပြုခြင်း](./GETTING_STARTED.md) · [ပထမဆုံး ပရောဂျက်](./Your_First_Project.md) — PyMT5 (Terminal SDK) ဘက်။
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — သင့် ပိုင်ရှင် key နဲ့ proto အကြမ်း။
