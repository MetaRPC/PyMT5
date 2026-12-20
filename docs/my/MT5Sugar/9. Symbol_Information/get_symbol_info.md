# symbol အချက်အလက် ယူ (`get_symbol_info`)

> **Sugar မက်သဒ်:** symbol ရဲ့ အရောင်းအဝယ် ပါရာမီတာ အပြည့် ကို ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_symbol_info(symbol)`
* **ပြန်လာတဲ့ တန်ဖိုး:** အရောင်းအဝယ် ပါရာမီတာ ပါတဲ့ `SymbolInfo` dataclass
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ဟုတ် | - | အရောင်းအဝယ် symbol (ဥပမာ "EURUSD") |

---

## ပြန်လာတဲ့ တန်ဖိုး

အောက်ပါ အကွက် တွေ ပါတဲ့ `SymbolInfo` dataclass:

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
|-------|------|-------------|
| `name` | `str` | symbol အမည် |
| `bid` | `float` | လက်ရှိ BID ဈေး |
| `ask` | `float` | လက်ရှိ ASK ဈေး |
| `spread` | `int` | လက်ရှိ spread၊ point နဲ့ |
| `digits` | `int` | ဈေး ရဲ့ ဒသမ နေရာ |
| `point` | `float` | အနည်းဆုံး ဈေး ပြောင်းလဲမှု (EURUSD ဆို 0.00001) |
| `volume_min` | `float` | အနည်းဆုံး volume၊ lot နဲ့ |
| `volume_max` | `float` | အများဆုံး volume၊ lot နဲ့ |
| `volume_step` | `float` | volume အဆင့် (ဥပမာ 0.01) |
| `contract_size` | `float` | စာချုပ် အရွယ်အစား (ပုံမှန် forex ဆို 100,000) |

**ပစ်တဲ့ ခြွင်းချက်:**

- symbol မတွေ့ရင် `ValueError`

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- symbol ပါရာမီတာ အပြည့် ကို တစ်ခါတည်း ယူတယ်
- SymbolInfo dataclass ပြန်တယ်
- သီးခြား ခေါ်တာ အများ ထက် ပိုမြန်တယ်
- လက်ရှိ ဈေး နဲ့ အရောင်းအဝယ် ကန့်သတ် ပါတယ်

**အဓိက လုပ်ပုံ:**

- symbol မရှိရင် ValueError ပစ်တယ်
- လက်ရှိ ဈေး ပြန်တယ် (bid/ask)
- စစ်ဆေးဖို့ volume ကန့်သတ် ပါတယ်
- margin/pip တွက်ဖို့ စာချုပ် အရွယ်အစား ပါတယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_symbol_info()
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က symbol စစ်ထုတ်ချက် နဲ့ Service.get_symbol_params_many() ခေါ်တယ်
2. Service က Account.symbol_params_many() ဆီ ပို့တယ်
3. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
4. Sugar က SymbolParams ကနေ အဓိက အကွက် 10 ခု ထုတ်တယ်
5. SymbolInfo dataclass ပြန်ပေးတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## ဘယ်အချိန် သုံးမလဲ

**`get_symbol_info()` သုံးသင့်ချိန်:**

- symbol ပါရာမီတာ အများ လို
- အရောင်းအဝယ် မလုပ်ခင် volume စစ်
- pip တန်ဖိုး တွက်
- မှန်တဲ့ digits နဲ့ ဈေး ပုံစံ ချ
- အရောင်းအဝယ် ကန့်သတ် စစ်

**မသုံးသင့်တဲ့ အချိန်:**

- လက်ရှိ ဈေး ပဲ လို (`get_bid()`/`get_ask()` သုံး)
- ပါရာမီတာ တစ်ခု ပဲ လို (သီးသန့် မက်သဒ် သုံး)
- symbol အားလုံး လို (`get_all_symbols()` သုံး)

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ symbol အချက်အလက်

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD အချက်အလက် ယူ
    info = await sugar.get_symbol_info("EURUSD")

    print(f"symbol: {info.name}")
    print(f"bid: {info.bid:.{info.digits}f}")
    print(f"ask: {info.ask:.{info.digits}f}")
    print(f"spread: {info.spread} points")
    print(f"ဒသမ: {info.digits}")
    print(f"point: {info.point}")
    print(f"volume ကန့်သတ်: {info.volume_min} - {info.volume_max}")
    print(f"volume step: {info.volume_step}")
    print(f"စာချုပ် အရွယ်: {info.contract_size}")

# Output:
# symbol: EURUSD
# bid: 1.08432
# ask: 1.08445
# spread: 13 points
# ဒသမ: 5
# point: 0.00001
# volume ကန့်သတ်: 0.01 - 100.0
# volume step: 0.01
# စာချုပ် အရွယ်: 100000.0
```

### ဥပမာ 2: volume စစ်ဆေး

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # symbol အချက်အလက် ယူ
    info = await sugar.get_symbol_info(symbol)

    # volume စစ်
    if desired_volume < info.volume_min:
        print(f"volume သေးလွန်း (အနည်းဆုံး: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"volume ကြီးလွန်း (အများဆုံး: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # အနီးဆုံး step အထိ ညှိ
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"volume ညှိပြီး: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # အခု အရောင်းအဝယ် လုပ်လို့ ရပြီ
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### ဥပမာ 3: pip တန်ဖိုး တွက်

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # lot 1 အတွက် pip တန်ဖိုး တွက်
    # forex အတွက်: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} pip တန်ဖိုး (lot 1):")
    print(f"  point: {info.point}")
    print(f"  စာချုပ် အရွယ်: {info.contract_size}")
    print(f"  pip 1 = ${pip_value:.2f}")

    # lot 0.1 အတွက်
    pip_value_mini = pip_value * 0.1
    print(f"  lot 0.1: pip တစ်ခု ${pip_value_mini:.2f}")

# Output:
# EURUSD pip တန်ဖိုး (lot 1):
#   point: 1e-05
#   စာချုပ် အရွယ်: 100000.0
#   pip 1 = $10.00
#   lot 0.1: pip တစ်ခု $1.00
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: ValueError ကို မကိုင်**
```python
# အမှား: symbol မရှိ
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # symbol FAKEUSD မတွေ့
```

**ဖြေရှင်းနည်း:** try-except နဲ့ ပတ်ပါ၊ ဒါမှမဟုတ် အရင် စစ်ပါ
```python
# အရင် ရှိမရှိ စစ်
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**အမှား 2: ဟောင်းနေတဲ့ ဈေး သုံး**
```python
# SymbolInfo ထဲက ဈေး က လက်ရှိ အခြေအနေ
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid နဲ့ info.ask က အခု စက္ကန့် 60 ကြာပြီ!
```

**ဖြေရှင်းနည်း:** info ကို ပြန်ယူပါ၊ ဒါမှမဟုတ် get_bid()/get_ask() သုံးပါ
```python
# လက်ရှိ ဈေး အတွက် သီးသန့် မက်သဒ် သုံး
current_bid = await sugar.get_bid("EURUSD")

# ဒါမှမဟုတ် symbol အချက်အလက် ပြန်ယူ
info = await sugar.get_symbol_info("EURUSD")
```

**အမှား 3: point နဲ့ pip ကို ရော**
```python
# point က pip မဟုတ်
info = await sugar.get_symbol_info("EURUSD")

# point = အနည်းဆုံး ဈေး ပြောင်းလဲ (0.00001)
# pip = point 10 (0.0001)

# point ကနေ pip တွက်
spread_pips = info.spread / 10  # point ကို pip ပြောင်း
```

---

## အကြံပြုချက်

**အကြံ 1: ဈေး ကို မှန်အောင် ပုံစံ ချ**
```python
info = await sugar.get_symbol_info("EURUSD")

# ပုံစံချဖို့ digits သုံး
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"ဈေး: {formatted}")  # 1.08432 (ဒသမ 5 နေရာ)
```

**အကြံ 2: volume ကို စစ်ပြီး ညှိ**
```python
def adjust_volume(desired, info):
    """volume ကို symbol ကန့်သတ် အတိုင်း ညှိ။"""
    # အနည်းဆုံး နဲ့ အများဆုံး ကြား ညှပ်
    volume = max(info.volume_min, min(desired, info.volume_max))

    # step အတိုင်း ညှိ
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**အကြံ 3: symbol အချက်အလက် ကို သိမ်းထား**
```python
# မကြာခဏ သုံးတဲ့ symbol တွေ မှတ်ထား
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """cache နဲ့ symbol အချက်အလက် ယူ။"""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# မှတ်ထားတဲ့ အချက်အလက် သုံး
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_all_symbols](get_all_symbols.md) - ရနိုင်တဲ့ symbol အားလုံး စာရင်း
- [is_symbol_available](is_symbol_available.md) - symbol ရှိမရှိ စစ်
- [get_symbol_digits](get_symbol_digits.md) - ဒသမ နေရာ ပဲ ယူ
- [get_min_stop_level](get_min_stop_level.md) - SL/TP အနည်းဆုံး အကွာ ယူ
