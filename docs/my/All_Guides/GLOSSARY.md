# PyMT5 ဝေါဟာရ

> ပရောဂျက် သီးသန့် ဝေါဟာရ နဲ့ အယူအဆ။ ဒီ ဝေါဟာရ က codebase တစ်လျှောက် သုံးတဲ့ PyMT5 ဖွဲ့စည်းပုံ၊ အစိတ်အပိုင်း၊ အလိုအလျောက် အရောင်းအဝယ် ဝေါဟာရ ကို ဖုံးပါတယ်။

---

## 🏗️ ဖွဲ့စည်းပုံ ဝေါဟာရ

### အလွှာ သုံးဆင့် ဖွဲ့စည်းပုံ

PyMT5 ရဲ့ အဓိက ပုံစံ။ စိတ်ကူး အဆင့် သုံးခု:

- **အဆင့် 1 (MT5Account):** MT5 terminal နဲ့ အနိမ့်အဆင့် gRPC ဆက်သွယ်မှု
- **အဆင့် 2 (MT5Service):** dataclass နဲ့ Python အမျိုးအစား ပါတဲ့ wrapper မက်သဒ်
- **အဆင့် 3 (MT5Sugar):** အဆင်သင့် ပုံစံ ပါတဲ့ အမြင့်အဆင့် အဆင်ပြေ မက်သဒ်

---

### MT5Account

**🔹 အဆင့် 1 - အနိမ့်အဆင့် API**

gRPC ပရိုတိုကော နဲ့ MT5 terminal ကို တိုက်ရိုက် ဝင်ခွင့် ပေးတဲ့ အခြေ အလွှာ။

**အဓိက လက္ခဏာ:**

- MT5 terminal ဆီ gRPC ခေါ်ဆိုမှု အကြမ်း
- အလိုအလျောက် ပြန်ချိတ် ပါတဲ့ ချိတ်ဆက်မှု ခံနိုင်ရည်
- protobuf Request/Response object နဲ့ အလုပ်လုပ်
- ထိန်းချုပ်မှု အပြည့်၊ ရှုပ်ထွေးမှု အများဆုံး
- MT5 လုပ်ဆောင်ချက် အားလုံး ဖုံးတဲ့ **async မက်သဒ် 43**
- protobuf Data object ပြန်ပေး
- exponential backoff နဲ့ အလိုအလျောက် ပြန်ချိတ်
- UUID ခြေရာခံ နဲ့ session စီမံခြင်း

**ဘယ်အချိန် သုံးမလဲ:** အသေးစိတ် ထိန်းချုပ်မှု၊ ကိုယ်ပိုင် ချိတ်ဆက်မှု၊ ကိုယ်ပိုင် wrapper ရေးခြင်း လိုတဲ့ အဆင့်မြင့် သုံးသူ။

**တည်နေရာ:** `package/MetaRpcMT5/mt5_account.py` (လိုင်း 1900 ဝန်းကျင်) — `MetaRpcMT5` က ထုတ်ပေးတဲ့ class

**စာရွက်စာတမ်း:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 အဆင့် 2 - Wrapper API**

proto ရှုပ်ထွေးမှု မပါတဲ့ ရိုးရှင်း လက်မှတ် ပေးတဲ့ အလယ် အလွှာ။

**အဓိက လက္ခဏာ:**

- သန့်ရှင်းတဲ့ Python အမျိုးအစား ပြန်ပေး (float, int, str, datetime)
- protobuf .data wrapper ကို အလိုအလျောက် ဖြေ
- Timestamp ကို datetime object အဖြစ် ပြောင်း
- အမျိုးအစား ပြောင်းခြင်း (proto ကနေ Python primitive/dataclass)
- ရိုးရှင်းတဲ့ မက်သဒ် အမည်
- အလိုအလျောက် ညှိမှု မရှိ (တိကျမှု ကို သင် ထိန်း)
- အဖြစ်များတဲ့ အခြေအနေ အတွက် **မက်သဒ် 37**
- အဓိက ရည်ရွယ်ချက်: MT5Sugar အတွက် ဖွဲ့စည်းပုံ middleware အလွှာ

**တန်ဖိုး ခွဲဝေမှု:**

- ✅ **တန်ဖိုး မြင့်/အလွန်မြင့် မက်သဒ် 11** - RPC ခေါ်ဆိုမှု အများကြီး ပေါင်း၊ protobuf ဖြေ ရှုပ်၊ datetime ပြောင်း

- ⚪ **တန်ဖိုး မရှိ/နိမ့် မက်သဒ် 25** - တိုက်ရိုက် ဖြတ်ပို့ ဒါမှမဟုတ် field တစ်ခုတည်း ထုတ်

**ဘယ်အချိန် သုံးမလဲ:** Sugar ထက် ထိန်းချုပ်မှု ပိုလို၊ MT5Account ထက် ရှုပ်ထွေးမှု နည်းလိုတဲ့ ကိုယ်ပိုင် ဗျူဟာ ရေးချိန်။

**တည်နေရာ:** `src/pymt5/mt5_service.py` (လိုင်း 1200+)

**စာရွက်စာတမ်း:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 အဆင့် 3 - အဆင်ပြေ API**

အဖြစ်များတဲ့ အရောင်းအဝယ် လုပ်ဆောင်ချက် အတွက် အမြင့်အဆင့် API။

**အဓိက လက္ခဏာ:**

- ချက်ချင်း ဝင်ခွင့် အတွက် property (`await sugar.balance`)
- context manager (`async with MT5Sugar(service) as sugar`)
- မှော်ကိန်း အစား enum (`Period.TODAY`၊ `OrderType.BUY`)
- ဉာဏ်ရှိ မူလတန်ဖိုး ပါတဲ့ ပေါင်းစည်း မက်သဒ်
- တစ်ကြောင်းတည်း လုပ်ဆောင်ချက်
- အမျိုးအစား အရိပ်အမြွက် နေရာတိုင်း
- API အရိုးရှင်းဆုံး၊ အစွန်း ကိစ္စ ကိုင်
- အသုံး 95% အတွက် **စတင်ဖို့ အကောင်းဆုံး**
- **မက်သဒ် 62 + ဂုဏ်သတ္တိ 7 = စုစုပေါင်း 69**

**အဓိက လုပ်ဆောင်ချက်:**

- `buy_market(symbol, volume)` - position ဖွင့်ဖို့ တစ်ကြောင်း
- `calculate_position_size(symbol, risk_percent, sl_pips)` - အန္တရာယ် အလိုက် volume အလိုအလျောက် တွက်
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - pip နဲ့ SL/TP ပါပြီး ဖွင့်
- `get_balance()`၊ `get_equity()` - အကောင့် အချက်အလက် အတွက် async မက်သဒ်
- `close_all_positions()` - အရေးပေါ် ထွက်

**ဘယ်အချိန် သုံးမလဲ:** မြန်မြန် ရေး၊ ပုံစံထုတ်၊ ရိုးရှင်းတဲ့ ဗျူဟာ၊ မြန် script။

**တည်နေရာ:** `src/pymt5/mt5_sugar.py` (လိုင်း 2100+)

**စာရွက်စာတမ်း:** [MT5Sugar အကျဉ်းချုပ်](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python သီးသန့် အယူအဆ

### Async/Await ပုံစံ
Python ရဲ့ ပါပြီးသား asynchronous ပရိုဂရမ် ပုံစံ။

**PyMT5 ထဲက မက်သဒ် အားလုံး async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # ဆောက်ပြီး ချိတ်
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # async လုပ်ဆောင်ချက် အားလုံး မှာ 'await' သုံးရမယ်
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# async function မောင်း
asyncio.run(main())
```

**ဘာလို့ async လဲ**

- gRPC ခေါ်ဆိုမှု အတွက် မပိတ်တဲ့ I/O
- လုပ်ဆောင်ချက် အများကြီး အတွက် စွမ်းဆောင်ရည် ပိုကောင်း
- stream ဒေတာ ကို ထိရောက်စွာ ကိုင်နိုင်
- ကွန်ရက် လုပ်ဆောင်ချက် အတွက် ပုံမှန် Python ပုံစံ

**စာရွက်စာတမ်း:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclass
Python ရဲ့ ဖွဲ့စည်းထားတဲ့ ဒေတာ ထည့်စရာ။

**MT5Service က သန့်ရှင်းတဲ့ ဒေတာ ဖွဲ့စည်းပုံ အတွက် dataclass သုံးပါတယ်:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # အကောင့် login နံပါတ်
    balance: float                                  # အကောင့် balance
    equity: float                                   # equity (balance + မျောနေတဲ့ အမြတ်/အရှုံး)
    user_name: str                                  # သုံးသူ အမည်
    leverage: int                                   # အကောင့် leverage (ဥပမာ 100)
    trade_mode: Any                                 # အရောင်းအဝယ် ပုံစံ (demo/real/contest)
    company_name: str                               # broker ကုမ္ပဏီ အမည်
    currency: str                                   # အပ်ငွေ ငွေကြေး
    server_time: Optional[datetime]                 # server အချိန်
    utc_timezone_shift_minutes: int                 # UTC နာရီကွာ
    credit: float                                   # credit ပမာဏ
    margin: float                                   # သုံးနေတဲ့ margin
    free_margin: float                              # free margin
    margin_level: float                             # margin level %
    profit: float                                   # မျောနေတဲ့ အမြတ်/အရှုံး

# သုံးပုံ
summary = await service.get_account_summary()
print(f"balance: {summary.balance}")  # ဂုဏ်သတ္တိ ကို ရှင်းရှင်း ဖတ်
print(f"အချိန်: {summary.server_time}")  # datetime object ဖြစ်ပြီးသား
```

**အကျိုး:**

- IDE အလိုအလျောက် ဖြည့်စွက် အတွက် အမျိုးအစား အရိပ်အမြွက်
- သန့်ရှင်းတဲ့ ဂုဏ်သတ္တိ ဝင်ခွင့် (dict သော့ မလို)
- အလိုအလျောက် __repr__ နဲ့ __eq__
- frozen=True နဲ့ မပြောင်းလဲ

---

### Async generator
ဒေတာ ကို asynchronous stream လုပ်တဲ့ Python နည်း။

**stream မက်သဒ် က async generator ပြန်ပေးပါတယ်:**
```python
# stream က async generator ပြန်တယ်
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"bid: {tick.bid}, ask: {tick.ask}")
    print(f"အချိန်: {tick.time}")

    # ဘယ်အချိန် မဆို break လို့ ရ
    if some_condition:
        break

# loop ထွက်ရင် အလိုအလျောက် ရှင်း
```

**အရေးကြီး စည်းမျဉ်း:**

- ဒေတာ သုံးဖို့ `async for` သုံးပါ
- break လုပ်ရင် generator အလိုအလျောက် ရပ်
- လက်နဲ့ ရှင်းစရာ မလို
- နယ်ပယ် သတ် stream အတွက် `async with` သုံးနိုင်

**timeout နဲ့ ဥပမာ:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("လုပ်ဆောင်ချိန် ကျော်သွားတယ်")
```

---

### ➕ Property
ရိုးရှင်းတဲ့ field လို ပုံပေါ်တဲ့၊ တွက်ထားတဲ့ Python ဂုဏ်သတ္တိ။

**MT5Sugar က ချက်ချင်း ဝင်ခွင့် အတွက် property သုံးပါတယ်:**

```python
# property - ကွင်း မလို!
balance = await sugar.balance       # sugar.get_balance() မဟုတ်
equity = await sugar.equity         # sugar.get_equity() မဟုတ်
margin = await sugar.margin         # sugar.get_margin() မဟုတ်
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# အားလုံး async property
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**အကျိုး:**

- စာလုံး ပိုသန့်
- ဂုဏ်သတ္တိ ဝင်ခွင့် လို ပုံပေါ်
- အတွင်းမှာ async ဆဲ
- မြန် script အတွက် ပိုကောင်း

---

### Context manager
အရင်းအမြစ် ကို အလိုအလျောက် ရှင်းတဲ့ Python ပုံစံ။

**MT5Sugar က async with ကို လက်ခံပါတယ်:**
```python
# အလွှာ အပြည့် ဆောက်
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# sugar ကို context manager နဲ့ သုံး
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# ပြီးရင် ရှင်း
await account.disconnect()
```

**ဘာလို့ context manager လဲ**

- ကုဒ် ဖွဲ့စည်းပုံ ပိုသန့်
- ပုံမှန် Python ပုံစံ
- နယ်ပယ် သတ် အရင်းအမြစ် သုံးမှု

**အရေးကြီး: လက်နဲ့ ရှင်းရပါမယ်**

ပြီးရင် `await account.disconnect()` ခေါ်ပါ။ မပျက်တဲ့ gRPC ချိတ်ဆက်မှု (`account.channel`) ကို ပိတ်ပြီး အရင်းအမြစ် လွှတ်ပါတယ်။

- မပျက်တဲ့ gRPC ချိတ်ဆက်မှု ပိတ်
- ကွန်ရက် အရင်းအမြစ် လွှတ်
- ချိတ်ဆက်မှု ယိုစိမ့်မှု တား
- ထွက်ချိန် DEADLINE_EXCEEDED အမှား ရှောင်

`disconnect()` မခေါ်ရင် ချိတ်ဆက်မှု ဖွင့်နေပြီး ပရိုဂရမ် ပိတ်ချိန် အရင်းအမြစ် ယိုစိမ့် ဒါမှမဟုတ် အမှား ဖြစ်နိုင်ပါတယ်။

**ရှင်းတာ မှန်တဲ့ အကြံပြု ပုံစံ:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # ဒီမှာ အလုပ်လုပ်
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # အမြဲ ရှင်း
```

---

## 📦 နည်းပညာ အယူအဆ

### အလိုအလျောက် ညှိခြင်း
အရောင်းအဝယ် ပါရာမီတာ ကို broker လိုအပ်ချက် နဲ့ အလိုအလျောက် ညှိခြင်း။

**ဘာတွေ ညှိသလဲ:**

- **Volume:** broker ရဲ့ volume အဆင့် နဲ့ လှည့် (ဥပမာ lot 0.01)
- **ဈေး:** symbol ရဲ့ tick အရွယ်/ဂဏန်း နဲ့ လှည့် (ဥပမာ EURUSD အတွက် ဒသမ 5 နေရာ)
- **Stop Loss / Take Profit:** symbol တိကျမှု နဲ့ ညှိ

**ဘယ်နေရာ:** MT5 terminal ကိုယ်တိုင် ညှိပါတယ် (MT5Service နဲ့ MT5Sugar နှစ်ခုလုံး အကျိုးရှိ)

**ဥပမာ:**
```python
# ပေးလိုက်တာ: volume=0.0234
# terminal က ညှိလိုက်တာ: volume=0.02 (broker အဆင့် က 0.01 ဆိုရင်)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**လိုရင် လက်နဲ့ ညှိ:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# volume အဆင့် ယူ
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# အဆင့် နဲ့ လှည့်
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# ရလဒ်: 0.02

# ဈေး ညှိဖို့ symbol digits ယူ
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# ဈေး ကို digits နဲ့ လှည့်
price = 1.09876543
normalized_price = round(price, digits)
# ရလဒ်: 1.09877 (ဂဏန်း 5 လုံး broker အတွက်)
```

---

### အန္တရာယ် အလိုက် volume တွက်ခြင်း

lot ပုံသေ အစား ဒေါ်လာ အန္တရာယ် အလိုက် position အရွယ် တွက်ပါ။

**ပုံသေနည်း:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**ပါရာမီတာ:**

- `risk_amount` - စွန့်ချင်တဲ့ ဒေါ်လာ ပမာဏ (ဥပမာ $50)
- `stop_loss_pips` - SL အထိ pip အကွာ (ဥပမာ pip 20)
- ရလဒ်: SL ထိရင် $50 အတိအကျ စွန့်တဲ့ lot အရွယ်

**မက်သဒ် (MT5Sugar):**

```python
# ပေးထားတဲ့ အန္တရာယ် အတွက် volume တွက်
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# အန္တရာယ် 2%၊ SL pip 50

# အန္တရာယ် တွက်ချက် နဲ့ ဝယ်
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**အသုံး:** အရောင်းအဝယ် အားလုံးမှာ အန္တရာယ် စီမံမှု တစ်သမတ်။

---

### Point နဲ့ pip
**Point:** symbol အတွက် အသေးဆုံး ဈေး ရွေ့လျားမှု (tick 1)။

**pip:** ရိုးရာ forex ယူနစ် (အတွဲ အများစု အတွက် 0.0001)။

**ဆက်နွယ်မှု:**

- **ဂဏန်း 5 လုံး broker:** pip 1 = point 10 (EURUSD: 1.10000 ကနေ 1.10010 = pip 1)
- **ဂဏန်း 3 လုံး broker:** pip 1 = point 1 (USDJPY: 110.00 ကနေ 110.01 = pip 1)

**PyMT5 မှာ:** API အားလုံး တစ်သမတ် အတွက် **point** သုံးပါတယ်။

**ပြောင်းခြင်း:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# point အရွယ် ယူ
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001၊ ဂဏန်း 5 လုံး broker အတွက်

# pip ကို point ပြောင်း
pips = 20
points = pips * 10  # ဂဏန်း 5 လုံး စုံ အတွက်
```

**ဘာလို့ point လဲ** တန်ဆာ အားလုံးမှာ သုံးလို့ ရ (forex၊ သတ္တု၊ အညွှန်း၊ crypto)။

---

### pip အခြေ မက်သဒ်
forex ကုန်သည် အတွက် point အစား pip နဲ့ အလုပ်လုပ်တဲ့ အဆင်ပြေ မက်သဒ်။

**မက်သဒ် (MT5Sugar):**

```python
# SL/TP ကို pip နဲ့ ထားတဲ့ ဈေးကွက် order
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# ဒါမှမဟုတ် အမည်တူ သုံး:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# ဒါမှမဟုတ် အမည်တူ သုံး:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# SL/TP ကို pip နဲ့ ထားတဲ့ စောင့်နေတဲ့ order (ဈေး အမှန် လို)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**အကျိုး:**

- SL/TP ကို pip နဲ့ သတ်မှတ် (forex ကုန်သည် နဲ့ ရင်းနှီး)
- ဈေး အဖြစ် အလိုအလျောက် ပြောင်း
- လက်နဲ့ တွက်တာ ထက် အမှား နည်း

---

### Trailing stop

အမြတ် ဘက်ကို ဈေး နောက်လိုက်တဲ့ ရွေ့လျား Stop Loss။

**ဘယ်လို အလုပ်လုပ်သလဲ:**

1. position က မူလ SL နဲ့ ဖွင့်
2. အမြတ် က တံခါး (ဥပမာ pip +40) ရောက်ရင်
3. SL က အရှုံးမရှိ နေရာ ဒါမှမဟုတ် ပိုကောင်းတဲ့ နေရာ ရွေ့
4. SL က ပုံသေ အကွာ နဲ့ ဈေး နောက်ဆက်လိုက်
5. ဈေး အဆင်ပြေဘက် ရွေ့ရင် အမြတ် ကို သော့ခတ်

**အကောင်အထည် ဥပမာ:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # အမြတ် စစ်ဖို့ position ယူ
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # ဒေါ်လာ
    trailing_distance_pips = 20  # pip 20

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # ဂဏန်း 5 လုံး အတွက်

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # SL ကို အပေါ်ပဲ ရွှေ့ (BUY position အတွက်)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**အသုံး:** လမ်းကြောင်း ရှိတဲ့ ဈေးကွက် မှာ အမြတ် သော့ခတ်ခြင်း။

---

### Hedging
လက်ရှိ အမြတ်/အရှုံး အဆင့် ကို သော့ခတ်ဖို့ ဆန့်ကျင်ဘက် position ဖွင့်ခြင်း။

**ဘယ်လို အလုပ်လုပ်သလဲ:**

1. ပင်မ position ဖွင့် (ဥပမာ BUY EURUSD lot 0.1)
2. ဈေး ဆန့်ကျင်ဘက် ရွေ့ (pip -50)
3. hedge စ: SELL EURUSD lot 0.1
4. အသားတင် position = 0 (အရှုံး ကို pip -50 မှာ သော့ခတ်)

**ရည်ရွယ်ချက်:**

- stop-loss မှာ မပိတ်ဘဲ အရှုံး ကို သော့ခတ်
- မတည်ငြိမ်/သတင်း အချိန် position ကို ကာကွယ်
- ထွက်ဖို့ အခွင့် ပိုကောင်းတာ စောင့်

**အကောင်အထည်:**
```python
# ပင်မ position
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... ဈေး က ဆန့်ကျင်ဘက် ရွေ့ ...

# hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# အသားတင် position = 0၊ အရှုံး သော့ခတ်
```

**သတိပေးချက်:** broker/စည်းမျဉ်း အားလုံး hedging ခွင့်မပြုပါ။ US broker တွေ ပုံမှန် hedging မရှိပါ။

---

### pending order
ဈေး သတ်မှတ် အဆင့် ရောက်ရင် အလိုအလျောက် အကောင်အထည် ပေါ်တဲ့ order။

**အမျိုးအစား:**

- **BUY LIMIT:** လက်ရှိ အောက် ဈေး မှာ ဝယ် (ပြန်ဆွဲ၊ ပြီးရင် တက်မယ် လို့ မျှော်)
- **SELL LIMIT:** လက်ရှိ အပေါ် ဈေး မှာ ရောင်း (တက်၊ ပြီးရင် ကျမယ် လို့ မျှော်)
- **BUY STOP:** လက်ရှိ အပေါ် ဈေး မှာ ဝယ် (အပေါ် ခွဲထွက်)
- **SELL STOP:** လက်ရှိ အောက် ဈေး မှာ ရောင်း (အောက် ခွဲထွက်)

**မက်သဒ် (MT5Sugar):**

```python
# SL/TP မပါ BUY LIMIT order တင်
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# SL/TP ပါ BUY LIMIT order တင်
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# SL/TP မပါ SELL STOP order တင်
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# SL/TP ပါ SELL STOP order တင် (သီးသန့် မက်သဒ် မရှိ၊ sell_stop + modify သုံး)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC နဲ့ ပရိုတိုကော ဝေါဟာရ

### gRPC

HTTP/2 သုံးတဲ့ စွမ်းဆောင်ရည် မြင့် RPC (Remote Procedure Call) framework။

**PyMT5 မှာ:**

- MT5Account အဆင့် က MT5 terminal ဆီ gRPC တောင်းဆိုမှု ပို့
- terminal က gRPC server မောင်း (gateway ကနေ ပြင်ဆင်)
- လုပ်ဆောင်ချက် အားလုံး အတွက် တောင်းဆို/အဖြေ ပုံစံ
- မပိတ်တဲ့ ခေါ်ဆိုမှု အတွက် async/await

**ချိတ်ဆက်မှု ပြင်ဆင်:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**စာရွက်စာတမ်း:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### protobuf

Protocol Buffers - Google ရဲ့ ဘာသာစကား မရွေး ဒေတာ စီရီယယ် ပုံစံ။

**PyMT5 မှာ:**

- MT5Account မက်သဒ် အားလုံး protobuf Request/Response သုံး
- .proto ဖိုင် ကနေ ထုတ်
- ထိရောက်တဲ့ ဒွိ စီရီယယ်
- အမျိုးအစား စိတ်ချရတဲ့ စာ ဖွဲ့စည်းပုံ

**ဥပမာ:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account အလွှာ - protobuf အဖြေ ကို အတွင်းမှာ ထုတ်ပြီးသား
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# ပြန်တာ: float (ဥပမာ 10000.0)
# မှတ်ချက်: မက်သဒ် က ပြန်မပေးခင် res.data.requested_value ကို အတွင်းမှာ ထုတ်

# MT5Service အလွှာ - ရလဒ် အတူတူ၊ မက်သဒ် အမည် ပဲ ကွာ
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# ပြန်တာ: float (ဥပမာ 10000.0)
```

**MT5Account နဲ့ MT5Service နှစ်ခုလုံး protobuf object မဟုတ်ဘဲ သန့်ရှင်းတဲ့ Python အမျိုးအစား (float, int, str) ပြန်ပေးပါတယ်။**

---

### ℹ️ return code

လုပ်ဆောင်ချက် အောင်မြင်/ကျရှုံး ပြတဲ့ protobuf return code။

**အဖြစ်များတဲ့ ကုဒ်:**

- **10009** = အောင်မြင် (TRADE_RETCODE_DONE)
- **10008** = pending order တင်ပြီး (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = တောင်းဆိုမှု ပယ်
- **10013** = တောင်းဆိုမှု မမှန်
- **10014** = volume မမှန်
- **10015** = ဈေး မမှန်
- **10016** = stop မမှန်
- **10018** = ဈေးကွက် ပိတ်
- **10019** = ငွေ မလုံလောက်
- **10031** = အရောင်းအဝယ် server နဲ့ ချိတ်ဆက်မှု မရှိ

**အရောင်းအဝယ် လုပ်ဆောင်ချက် မှာ returned_code ကို အမြဲ စစ်ပါ။**

**ဥပမာ:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"အရောင်းအဝယ် အောင်ပြီ! ticket: {result.order}")
elif result.returned_code == 10019:
    print("ငွေ မလုံဘူး")
else:
    print(f"အရောင်းအဝယ် မအောင်ဘူး: ကုဒ် {result.returned_code}")
```

**စာရွက်စာတမ်း:** [return code ကိုးကားချက်](RETURN_CODES_REFERENCE.md)

---

### 📡 stream ပုံစံ
async generator သုံးတဲ့၊ ချက်ချင်း ရောက်လာတဲ့ ဒေတာ stream။

**stream မက်သဒ်:**
```python
# tick ဒေတာ stream
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"bid: {tick.bid}, ask: {tick.ask}")
    if should_stop:
        break  # အလိုအလျောက် ရှင်း

# အရောင်းအဝယ် ဖြစ်ရပ် stream
async for trade_data in account.on_trade():
    print(f"အမျိုးအစား: {trade_data.type}")
    if trade_data.event_data:
        print(f"order အသစ်: {len(trade_data.event_data.new_orders)}")

# position အမြတ် stream (500ms တိုင်း စစ်)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"ticket {pos.ticket}: ${pos.profit}")
```

**အရေးကြီး စည်းမျဉ်း:**

- stream သုံးဖို့ `async for` သုံးပါ
- ရပ်ဖို့ break (အလိုအလျောက် ရှင်း)
- လက်နဲ့ ရှင်းစရာ မလို
- အချိန် ကန့်သတ် အတွက် asyncio.timeout သုံးနိုင် (Python 3.11+)

**timeout နဲ့:**
```python
import asyncio

# Python 3.11 နဲ့ အထက်
async with asyncio.timeout(60):  # အများဆုံး စက္ကန့် 60
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 နဲ့ အောက် - asyncio.wait_for သုံး
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**စာရွက်စာတမ်း:** [gRPC stream စီမံခြင်း](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ အရောင်းအဝယ် ဝေါဟာရ

### အခြေခံ အရောင်းအဝယ် ဝေါဟာရ

MT5 နဲ့ မလုပ်ခင် ကုန်သည် တိုင်း နားလည်ရမယ့် အဓိက အယူအဆ။

| ဝေါဟာရ | ဖော်ပြချက် | ဥပမာ / အသေးစိတ် |
|------|-------------|-------------------|
| **bid** | broker က သင့်ဆီက **ဝယ်** တဲ့ ဈေး (သင် **bid** မှာ **ရောင်း**) | EURUSD bid: 1.10000 |
| **ask** | broker က သင့်ကို **ရောင်း** တဲ့ ဈေး (သင် **ask** မှာ **ဝယ်**) | EURUSD ask: 1.10002 |
| **spread** | ask နဲ့ bid ကွာခြားချက် (broker ရဲ့ ကော်မရှင်) | ask 1.10002 - bid 1.10000 = spread pip 2 |
| **Long / Buy** | BUY position ဖွင့် (ဈေး တက်ရင် အမြတ်) | EURUSD ကို 1.10000 မှာ ဝယ်၊ 1.10050 မှာ ပိတ် = အမြတ် pip +50 |
| **Short / Sell** | SELL position ဖွင့် (ဈေး ကျရင် အမြတ်) | EURUSD ကို 1.10000 မှာ ရောင်း၊ 1.09950 မှာ ပိတ် = အမြတ် pip +50 |
| **position** | အမြတ် သို့ အရှုံး ဖြစ်နိုင်တဲ့ ဖွင့်ထားတဲ့ အရောင်းအဝယ် (BUY သို့ SELL) | EURUSD lot 0.1 ကို 1.10000 မှာ BUY (အခု အမြတ် +$50) |
| **order** | position ဖွင့်ဖို့ တောင်းဆိုချက် | market order (ချက်ချင်း)၊ pending order (သတ်မှတ် ဈေး မှာ) |
| **market order** | လက်ရှိ ဈေး မှာ ချက်ချင်း အကောင်အထည် ပေါ်တဲ့ order | EURUSD ကို လက်ရှိ ask ဈေး မှာ BUY |
| **pending order** | ဈေး အဆင့် ရောက်ရင် အလိုအလျောက် စတဲ့ order | 1.09950 မှာ BUY LIMIT (ဈေး အဲဒီ အဆင့် ကျရင်) |
| **lot / volume** | position အရွယ် (lot 1 = အခြေ ငွေကြေး ယူနစ် 100,000) | lot 0.01 = ယူနစ် 1,000 (micro lot) |
| **Stop Loss (SL)** | အရှုံး ကန့်သတ်ဖို့ အလိုအလျောက် ထွက်တဲ့ ဈေး အဆင့် | SL 1.09950 က အရှုံး ကို pip 50 ကန့်သတ် |
| **Take Profit (TP)** | အမြတ် ယူဖို့ အလိုအလျောက် ထွက်တဲ့ ဈေး အဆင့် | TP 1.10050 က အမြတ် pip 50 သော့ခတ် |
| **pip** | ဈေး ရွေ့လျားမှု စံ ယူနစ် (forex အများစု 0.0001) | EURUSD: 1.10000 ကနေ 1.10001 = pip 1 |
| **point** | အသေးဆုံး ဈေး ရွေ့လျားမှု (tick 1) | ဂဏန်း 5 လုံး broker: pip 1 = point 10 |
| **leverage** | broker ဆီက ချေးတဲ့ အရင်း (ဥပမာ 1:100) | 1:100 နဲ့ margin $1,000 နဲ့ $100,000 ထိန်း |
| **margin** | ဖွင့်ထားတဲ့ position အတွက် အာမခံ အဖြစ် ပိတ်ထားတဲ့ ငွေ | EURUSD lot 1 ကို leverage 1:100 နဲ့ ဖွင့် = margin $1,000 |
| **free margin** | position အသစ် ဖွင့်ဖို့ ရနိုင်တဲ့ ငွေ | လက်ကျန် $10,000 - margin $1,000 = free margin $9,000 |
| **လက်ကျန် (balance)** | ဖွင့်ထားတဲ့ position မထည့်တဲ့ အကောင့် ငွေ | မူလ အပ်ငွေ + ပိတ်ပြီး အရောင်းအဝယ် အမြတ်/အရှုံး |
| **equity** | လက်ရှိ အကောင့် တန်ဖိုး (လက်ကျန် +/- မပိတ်ရသေးတဲ့ အမြတ်/အရှုံး) | လက်ကျန် $10,000 + မပိတ်ရသေးတဲ့ အမြတ် $500 = equity $10,500 |
| **floating P/L** | ဖွင့်ထားတဲ့ position ရဲ့ မရသေးတဲ့ အမြတ်/အရှုံး | position အခု အမြတ် +$50 (မပိတ်ရသေး) |
| **margin level** | equity နဲ့ margin အချိုး (%) | equity $10,500 / margin $1,000 = 1050% |
| **margin call** | margin level က တံခါး အောက် ကျရင် သတိပေး | broker က margin level 100% မှာ သတိပေး |
| **stop out** | margin level အလွန်နိမ့်ရင် position ကို အလိုအလျောက် ပိတ် | broker က margin level 50% မှာ position ပိတ် |
| **drawdown** | အမြင့်ဆုံး လက်ကျန်/equity ကနေ ကျဆင်း | အမြင့် $11,000 ကနေ လက်ရှိ $10,000 = drawdown $1,000 (9.09%) |
| **slippage** | မျှော်မှန်း ဈေး နဲ့ အကောင်အထည် ဈေး ကွာခြား | တောင်း 1.10000၊ အကောင်အထည် 1.10003 = slippage pip 3 |

**API သုံးဖို့ အရေးကြီး:**

```python
# လက်ရှိ ဈေး ယူ
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# အကောင့် အခြေအနေ ယူ
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# position ဖွင့်
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# position ပိတ်
await sugar.close_position(buy_ticket)

# SL/TP ပြင်
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### အန္တရာယ် ပမာဏ
Stop Loss ထိရင် စွန့်ချင်တဲ့ ဒေါ်လာ ပမာဏ။

**ဥပမာ:** အရောင်းအဝယ် တစ်ခု $50 အန္တရာယ် ဆို SL ထိရင် $50 အတိအကျ ဆုံးပါမယ်။

**သုံးတဲ့ နေရာ:**

```python
# အန္တရာယ် 2%၊ SL pip 50 အတွက် volume တွက်
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# အန္တရာယ် တွက်ချက် နဲ့ ဖွင့်
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# balance ရဲ့ 2% အတိအကျ အန္တရာယ်
```

---

### အရှုံးမရှိ နေရာ (breakeven)
အန္တရာယ် ပျောက်အောင် Stop Loss ကို ဝင်ဈေး ဆီ ရွှေ့ခြင်း။

**ဥပမာ:**

- ဝင်: 1.10000 မှာ BUY
- ဈေး 1.10050 တက် (အမြတ် pip +50)
- SL ကို 1.09950 ကနေ 1.10000 (အရှုံးမရှိ) ရွှေ့
- အခု အန္တရာယ် မရှိ: အဆိုးဆုံး = အရှုံးမရှိ

**အကောင်အထည်:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pip

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid အရောင်းအဝယ်
လက်ရှိ ဈေး အပေါ်အောက် ညီတူ အကွာ မှာ pending order အများကြီး တင်တဲ့ ဗျူဟာ။

**ဘယ်လို အလုပ်လုပ်သလဲ:**

1. လက်ရှိ ဈေး အောက် Buy Limit order တင် (ဥပမာ pip 20 တိုင်း)
2. လက်ရှိ ဈေး အပေါ် Sell Limit order တင် (ဥပမာ pip 20 တိုင်း)
3. ဈေး အတက်အကျ လုပ်ရင် order စပြီး TP မှာ ပိတ်
4. ဘောင်ထဲ ရွေ့တဲ့ ဈေးကွက် မှာ အကောင်းဆုံး

**ဥပမာ:**
```
Price: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**အကောင်အထည်:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # pip ကို point ပြောင်း

    # Ask အောက် BUY LIMIT order တင်
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Bid အပေါ် SELL LIMIT order တင်
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**သတိပေးချက်:** မတည်ငြိမ်မှု မြင့်ရင် order အများကြီး စပြီး ထိတွေ့မှု တိုးနိုင်ပါတယ်။

---

### Scalping
အမြတ် အသေး (pip 5-25) နဲ့ stop ကျပ် (pip 10-20) ပါတဲ့ မြန် အရောင်းအဝယ် ဗျူဟာ။

**လက္ခဏာ:**

- ကိုင်ချိန် အလွန်တို (စက္ကန့်-မိနစ်)
- နိုင်နှုန်း မြင့်၊ အရောင်းအဝယ် တစ်ခု အမြတ် အသေး
- အန္တရာယ်:အကျိုး ပုံမှန် 1:1 ကနေ 1:2
- spread နိမ့် လို

**အကောင်အထည်:**
```python
# SL pip 10၊ TP pip 15 နဲ့ scalp
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### သတင်း အရောင်းအဝယ်
သတင်း ကြီး မတိုင်ခင် ဈေး နှစ်ဘက်လုံး order တင်ခြင်း။

**ဘယ်လို အလုပ်လုပ်သလဲ:**

1. သတင်း မတိုင်ခင်: အပေါ် Buy Stop + အောက် Sell Stop တင်
2. သတင်း ထွက်: ဈေး တစ်ဘက် ခွဲထွက်
3. order တစ်ခု စ၊ ကျန်တစ်ခု ပယ်ဖျက်
4. မတည်ငြိမ်မှု ထိုးတက် ကို ဖမ်း

**ဥပမာ:**
```
Current price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Price spikes to 1.10050 -> Buy Stop triggers -> Cancel Sell Stop
```

**အကောင်အထည်:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # pip 30

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... သတင်း စောင့် ...

# မှတ်ချက်: MT5Sugar မှာ delete_order မက်သဒ် မရှိ
# စောင့်နေတဲ့ order ပယ်ဖို့ MT5Service သို့မဟုတ် MT5Account အလွှာ မက်သဒ် သုံး
```

**သတိပေးချက်:** သတင်း အချိန် slippage က order နှစ်ခုလုံး စေနိုင်ပါတယ်။

---

### volume ကန့်သတ်
position အရွယ် ပေါ် broker ကန့်သတ်။

**ဒီလို ယူပါ:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**သုံးတာ:** volume စစ်ဆေးခြင်း။

**စစ်ဆေး:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # အဆင့် နဲ့ လှည့်
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 ပြင်ဆင်ချက် ဝေါဟာရ

### settings.json

ဥပမာတွေ က ပြင်ဆင်ချက် ကို **`examples/0_common/settings.json`** ကနေ ဖတ်ပါတယ် — `examples/0_common/demo_helpers.py` ထဲက `load_settings()` က ဖတ်တဲ့ ရိုး JSON။ ဒီ ပရောဂျက် မှာ `.env` / ပတ်ဝန်းကျင် ကိန်းရှင် အလွှာ မရှိပါ။

**field:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **လိုအပ်** (`load_settings()` က စစ်): `user`၊ `password`၊ `grpc_server`၊ `mt_cluster`၊ `test_symbol`။
- **ရွေးချယ်နိုင်:** `api_key` — မရှိရင် `MRPC_API_KEY` ပတ်ဝန်းကျင် ကိန်းရှင်၊ ပြီးရင် `"TRIAL"`။
- `host`၊ `port` နဲ့ `test_volume` ကို ကိုးကားဖို့ ထားပါတယ်။ `load_settings()` / `create_and_connect_mt5()` က **မဖတ်ပါ**။

`grpc_server` က MetaRPC gateway လိပ်စာ။ `mt_cluster` က `connect_by_server_name()` ကို ပေးတဲ့ MT5 server အမည်။

**အသုံး:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # settings.json ဖတ်
account = await create_and_connect_mt5(config)  # MT5Account ဆောက်၊ ပြီးမှ connect_by_server_name(server_name=config["mt_cluster"])
```

**သတိပေးချက်:** `settings.json` မှာ အကောင့် အချက်အလက် အစစ် ပါတယ် — git ထဲ မထည့်ပါနဲ့ (`.gitignore` ထဲ ထည့်ပါ)။

---

## အစိတ်အပိုင်း ဖြတ် ဝေါဟာရ

### အစုလိုက် လုပ်ဆောင်ချက်
position/order အများအပြား ပေါ် တစ်ပြိုင်နက် လုပ်ခြင်း။

**မက်သဒ် (MT5Sugar):**
```python
# position အားလုံး ပိတ်
count = await sugar.close_all_positions()          # position အားလုံး
count = await sugar.close_all_positions("EURUSD")  # symbol အလိုက် ပဲ
```

**မှတ်ချက်:** pending order ဖျက်ဖို့ MT5Service သို့ MT5Account အဆင့် မက်သဒ် သုံးပါ။

**အသုံး:** အရေးပေါ် ထွက်၊ session အဆုံး ရှင်း၊ ဗျူဟာ ပြန်စ။

---

### 📝 မှတ်တမ်း မေးမြန်းချက်
ဆန်းစစ်ဖို့ အရင် order နဲ့ position ပြန်ယူခြင်း။

**မက်သဒ် (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# order မှတ်တမ်း ယူ
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# position မှတ်တမ်း ယူ
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**အသုံး:** စွမ်းဆောင်ရည် ဆန်းစစ်၊ အရောင်းအဝယ် မှတ်တမ်း၊ ဗျူဟာ စစ်ဆေး။

---

### ပညာပေး ပရောဂျက်

PyMT5 ဥပမာ နဲ့ helper က ပညာပေး ပစ္စည်း နဲ့ API သရုပ်ပြ ပါ။ ထုတ်လုပ်မှု အရောင်းအဝယ် စနစ် မဟုတ်ပါ။

**အဓိပ္ပာယ်:**

- ကုဒ် နဲ့ ပုံစံ လေ့လာပါ (YES)
- လိုအပ်ချက် အတွက် ပြင်ပါ (YES)
- demo အကောင့် ပေါ် စမ်းပါ (YES)
- သင့် ဗျူဟာ ရေးဖို့ ပုံစံ အဖြစ် သုံးပါ (YES)
- ပိုက်ဆံ အစစ် နဲ့ ဒီအတိုင်း မသုံးပါနဲ့ (NO)
- ထုတ်လုပ်မှု အဆင့် အန္တရာယ် စီမံမှု မျှော်လင့်မထားပါနဲ့ (NO)
- အစွန်း ကိစ္စ အားလုံး အတွက် အမှား ကိုင်တွယ်မှု ပြည့်စုံမယ် လို့ မျှော်လင့်မထားပါနဲ့ (NO)

**မှတ်ပါ:** ဒါတွေက ပညာပေး ဥပမာ ပါ။ တိုက်ပွဲ စမ်းထားတဲ့ ထုတ်လုပ်မှု စနစ် မဟုတ်ပါ။

---

## Python သီးသန့် ပုံစံ

### ခြွင်းချက် ကိုင်တွယ်ခြင်း
API အမှား အတွက် Python ရဲ့ အမှား ကိုင်တွယ် နည်း။

**ကိုယ်ပိုင် ခြွင်းချက်:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"ချိတ်ဆက်မှု မအောင်ဘူး: {e}")
except ApiExceptionMT5 as e:
    print(f"API အမှား: {e}")
```

**အရောင်းအဝယ် လုပ်ဆောင်ချက် အမှား:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"position ဖွင့်ပြီး: ticket {ticket}")
except RuntimeError as e:
    # returned_code != 10009 ဆိုရင် MT5Sugar က RuntimeError ပစ်
    print(f"အရောင်းအဝယ် မအောင်ဘူး: {e}")
except Exception as e:
    print(f"မမျှော်လင့်တဲ့ အမှား: {e}")
```

---

### အမျိုးအစား အရိပ်အမြွက်
IDE အထောက်အပံ့ ပိုကောင်းအောင် Python ရဲ့ ရွေးချယ်နိုင် static အမျိုးအစား။

**PyMT5 ကုဒ် အားလုံး အမျိုးအစား အရိပ်အမြွက် သုံးပါတယ်:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """အကောင့် balance ယူတယ်။"""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """ဈေးကွက် ဈေး မှာ BUY position ဖွင့်တယ်။

    ပြန်လာတာ:
        int: ticket နံပါတ်
    """
    pass
```

**အကျိုး:**

- IDE အလိုအလျောက် ဖြည့်စွက်
- static အမျိုးအစား စစ် (mypy)
- စာရွက်စာတမ်း ပိုကောင်း
- မောင်းချိန် မတိုင်ခင် အမှား ဖမ်း

---

### 🧱 Enum
နာမည်ပေး ကိန်းသေ အတွက် Python ရဲ့ စာရင်း အမျိုးအစား။

**PyMT5 က မှော်ကိန်း အစား enum သုံးပါတယ်:**
```python
# MT5Sugar enum
from pymt5.mt5_sugar import OrderType, Period

# protobuf enum
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# မှော်ကိန်း အစား
order_type = OrderType.BUY  # 0 မဟုတ်
period = Period.TODAY       # 0 မဟုတ်

# symbol ဂုဏ်သတ္တိ
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # 1 မဟုတ်
)

# အကောင့် ဂုဏ်သတ္တိ
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # 0 မဟုတ်
)
```

**စာရွက်စာတမ်း:** [ENUM အသုံး ကိုးကားချက်](ENUMS_USAGE_REFERENCE.md)

---

## နောက်ထပ် ကြည့်ရန်

- **[MT5Account ပင်မ အကျဉ်းချုပ်](../MT5Account/MT5Account.Master.Overview.md)** - အနိမ့်အဆင့် API ကိုးကားချက် အစုံ
- **[MT5Service API အကျဉ်းချုပ်](../MT5Service/MT5Service.Overview.md)** - အလယ်အဆင့် wrapper API
- **[MT5Sugar API ကိုးကားချက်](../MT5Sugar/MT5Sugar.Master.Overview.md)** - အမြင့်အဆင့် Sugar API
- **[gRPC stream စီမံခြင်း](GRPC_STREAM_MANAGEMENT.md)** - stream subscribe လမ်းညွှန်
- **[return code ကိုးကားချက်](RETURN_CODES_REFERENCE.md)** - return code ကိုးကားချက် အစုံ
- **[User Code Sandbox လမ်းညွှန်](USERCODE_SANDBOX_GUIDE.md)** - ကိုယ်ပိုင် ကုဒ် ဘယ်လို ရေးမလဲ
- **[ပထမဆုံး ပရောဂျက်](Your_First_Project.md)** - ပြင်ဆင်ချက် နဲ့ အမြန် စတင် လမ်းညွှန်
- **[ENUM အသုံး ကိုးကားချက်](ENUMS_USAGE_REFERENCE.md)** - ရနိုင်တဲ့ enum အားလုံး
- **[Protobuf Inspector လမ်းညွှန်](PROTOBUF_INSPECTOR_GUIDE.md)** - protobuf အမျိုးအစား စူးစမ်း

---

"အရောင်းအဝယ် ကို လုံခြုံစွာ လုပ်ပါ။ ကုဒ် ကို သန့်ရှင်းစွာ ရေးပါ။ async function တွေ `await` ကို ချောချောမွေ့မွေ့ ဖြစ်ပါစေ။"

