# အများဆုံး lot အရွယ်အစား ယူ (`get_max_lot_size`)

> **Sugar မက်သဒ်:** အရောင်းအဝယ် symbol အတွက် ခွင့်ပြုတဲ့ အများဆုံး position အရွယ်အစား ကို ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_max_lot_size(symbol)`
* **ပြန်လာတဲ့ တန်ဖိုး:** lot နဲ့ အများဆုံး volume (float)
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ဟုတ် | - | အရောင်းအဝယ် symbol (ဥပမာ "EURUSD") |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `float` | lot နဲ့ အများဆုံး volume (ဥပမာ forex စုံတွဲ အများစု ဆို 100.0) |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- broker ခွင့်ပြုတဲ့ အများဆုံး lot အရွယ်အစား ယူတယ်
- symbol အလိုက် ကန့်သတ်
- volume စစ်ဖို့ လိုတယ်
- symbol အရောင်းအဝယ် ပါရာမီတာ ရဲ့ အစိတ်အပိုင်း

**အဓိက လုပ်ပုံ:**

- broker သတ်မှတ်တဲ့ အများဆုံး ပြန်တယ်
- forex အဓိက စုံတွဲ ဆို ပုံမှန် 100.0 lot
- symbol အမျိုးအစား အလိုက် ကွဲနိုင်တယ်
- ဒီ ကန့်သတ် ကျော်ရင် order ငြင်းတယ်
- SymbolInfo.volume_max နဲ့ တူတယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_max_lot_size()
    ↓ calls
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ calls
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က SYMBOL_VOLUME_MAX ဂုဏ်သတ္တိ နဲ့ Service.get_symbol_double() ခေါ်တယ်
2. Service က Account.symbol_info_double() ဆီ ပို့တယ်
3. Account က property enum ပါတဲ့ gRPC တောင်းဆိုမှု ပို့တယ်
4. Terminal က symbol ရဲ့ အများဆုံး volume ယူတယ်
5. float တန်ဖိုး ပြန်တယ် (အများဆုံး lot)

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## ဘယ်အချိန် သုံးမလဲ

**`get_max_lot_size()` သုံးသင့်ချိန်:**

- position အရွယ်အစား ကြီး ကို စစ်
- position အရွယ်အစား စစ်ဆေး ဆောက်
- အရောင်းအဝယ် ကန့်သတ် စစ်
- တွက်ထားတဲ့ volume ကို ညှပ်
- အန္တရာယ် စီမံ စနစ် ဆောက်

**မသုံးသင့်တဲ့ အချိန်:**

- SymbolInfo ရှိပြီးသား (info.volume_max သုံး)
- position သေး သေး အရောင်းအဝယ် (ကန့်သတ် မထိနိုင်)
- အများဆုံး ကို ကုဒ် ထဲမှာ ပုံသေ ရေးထားပြီး သိ
- volume မစစ်

---

## 🔗 ဥပမာ

### ဥပမာ 1: အများဆုံး lot အရွယ်အစား စစ်

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("lot အရွယ် အများဆုံး:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Output:
# lot အရွယ် အများဆုံး:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### ဥပမာ 2: အရောင်းအဝယ် မလုပ်ခင် volume စစ်

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # ကြီးလွန်း

    # အများဆုံး ယူ
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"အမှား: lot {desired_volume} က အများဆုံး {max_volume} ကျော်")
        print(f"အများဆုံး အထိ လျှော့: {max_volume}")
        desired_volume = max_volume

    # အခု အရောင်းအဝယ် လုပ်လို့ ရပြီ
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"order တင်ပြီး: {ticket} (lot {desired_volume})")

# Output:
# အမှား: lot 150.0 က အများဆုံး 100.0 ကျော်
# အများဆုံး အထိ လျှော့: 100.0
# order တင်ပြီး: 123456789 (lot 100.0)
```

### ဥပမာ 3: တွက်ထားတဲ့ volume ကို ညှပ်

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # အန္တရာယ် အလိုက် position အရွယ် တွက်
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # အန္တရာယ် များ
        sl_pips=10  # SL တင်း
    )

    print(f"တွက်ထားတဲ့ volume: {calculated_volume} lots")

    # ကန့်သတ် ယူ
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # အပိုင်းအခြား ထဲ ညှပ်
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"volume ကို ကန့်သတ်: {final_volume} lots")

    # လုံခြုံတဲ့ volume နဲ့ အရောင်းအဝယ် လုပ်
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"order တင်ပြီး: {ticket}")

# Output:
# တွက်ထားတဲ့ volume: 200.0 lots
# volume ကို ကန့်သတ်: 100.0 lots
# order တင်ပြီး: 123456789
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: symbol အားလုံး အများဆုံး တူမယ် ထင်**
```python
# အမှား: အများဆုံး က symbol အလိုက် ပြောင်း
max_forex = 100.0  # forex အတွက် ပုံသေ ရေးထား

# crypto က အများဆုံး မတူနိုင်
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # မအောင်မြင်နိုင်
```

**ဖြေရှင်းနည်း:** အမြဲ တိုက်ရိုက် ယူပါ
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**အမှား 2: အနည်းဆုံး ကိုပါ မစစ်**
```python
# အများဆုံး ပဲ စစ်နေ
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# ဒါပေမဲ့ အနည်းဆုံး က 0.01 ဖြစ်နိုင်
await sugar.buy_market("EURUSD", volume=volume)  # မအောင်မြင်
```

**ဖြေရှင်းနည်း:** အနည်းဆုံး နဲ့ အများဆုံး နှစ်ခုလုံး စစ်ပါ
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**အမှား 3: ဒသမ အမှား အနည်းငယ် နဲ့ ကျော်**
```python
# ဒသမ အမှား ကြောင့် တွက်တာ အနည်းငယ် ကျော်နိုင်
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# တင်းကျပ်စွာ နှိုင်းရင် မှား
if calculated > max_vol:
    # မလိုဘဲ အောက် ညှိ
```

**ဖြေရှင်းနည်း:** အရင် volume step အတိုင်း ညှိပါ
```python
info = await sugar.get_symbol_info("EURUSD")

# step အတိုင်း ညှိ
volume = round(calculated / info.volume_step) * info.volume_step

# ပြီးမှ ညှပ်
volume = min(volume, info.volume_max)
```

---

## အကြံပြုချက်

**အကြံ 1: volume စစ်တဲ့ အကူ**
```python
async def validate_volume(sugar, symbol, volume):
    """volume ကို ကန့်သတ် အတိုင်း စစ်ပြီး ညှိ။"""
    info = await sugar.get_symbol_info(symbol)

    # step အတိုင်း ညှိ
    volume = round(volume / info.volume_step) * info.volume_step

    # အပိုင်းအခြား ထဲ ညှပ်
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# သုံးပုံ
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"{desired} ကနေ {safe_volume} ကို ညှိပြီး")
```

**အကြံ 2: volume ကန့်သတ် အားလုံး ယူ**
```python
async def get_volume_constraints(sugar, symbol):
    """volume နဲ့ ဆိုင်တဲ့ ကန့်သတ် အားလုံး ယူ။"""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# သုံးပုံ
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"volume အပိုင်းအခြား: {constraints['range']}")
print(f"step: {constraints['step']}")
print(f"ဖြစ်နိုင်တဲ့ တန်ဖိုး: {constraints['step_count']}")

# Output:
# volume အပိုင်းအခြား: 0.01 - 100.0
# step: 0.01
# ဖြစ်နိုင်တဲ့ တန်ဖိုး: 9991
```

**အကြံ 3: လုံခြုံ volume တွက်ချက်**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """ကန့်သတ် အားလုံး ပြည့်အောင် volume တွက်။"""
    info = await sugar.get_symbol_info(symbol)

    # step အတိုင်း ညှိ
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # အပိုင်းအခြား ထဲ ညှပ်
    if volume < info.volume_min:
        print(f"volume {desired_volume} က အနည်းဆုံး {info.volume_min} အောက်၊ အနည်းဆုံး သုံးမယ်")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"volume {desired_volume} က အများဆုံး {info.volume_max} အပေါ်၊ အများဆုံး သုံးမယ်")
        volume = info.volume_max

    # နောက်ဆုံး စစ်
    if volume != desired_volume:
        print(f"volume ညှိပြီး: {desired_volume} → {volume}")

    return volume

# သုံးပုံ
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Output: volume 150.0 က အများဆုံး 100.0 အပေါ်၊ အများဆုံး သုံးမယ်
# Output: volume ညှိပြီး: 150.0 → 100.0
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - symbol အချက်အလက် အပြည့် ယူ (volume_max ပါ)
- [calculate_position_size](calculate_position_size.md) - အန္တရာယ် နဲ့ position အရွယ်အစား တွက်
- [can_open_position](can_open_position.md) - position ဖွင့်လို့ရသလား စစ်
