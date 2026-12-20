# အနည်းဆုံး stop အဆင့် ယူ (`get_min_stop_level`)

> **Sugar မက်သဒ်:** Stop Loss နဲ့ Take Profit အတွက် ခွင့်ပြုတဲ့ အနည်းဆုံး အကွာ ကို point နဲ့ ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_min_stop_level(symbol)`
* **ပြန်လာတဲ့ တန်ဖိုး:** point နဲ့ အနည်းဆုံး stop အဆင့် (integer)
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_min_stop_level(self, symbol: str) -> int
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
| `int` | point နဲ့ အနည်းဆုံး stop အဆင့် (0 ဆို ကန့်သတ် မရှိ) |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- ဈေး နဲ့ SL/TP ကြား ခွင့်ပြုတဲ့ အနည်းဆုံး အကွာ ယူတယ်
- point နဲ့ ပြန်တယ် (pip မဟုတ်)
- SL/TP တင်တာ ကို စစ်ဖို့ သုံးတယ်
- broker သတ်မှတ်တဲ့ ကန့်သတ်

**အဓိက လုပ်ပုံ:**

- အနည်းဆုံး ကန့်သတ် မရှိရင် 0 ပြန်တယ်
- တန်ဖိုး က point (EURUSD: 1 point = 0.00001)
- SL နဲ့ TP နှစ်ခုလုံး ကို အနည်းဆုံး တူညီ ကျတယ်
- ဖွင့်ဈေး မဟုတ်၊ လက်ရှိ ဈေး ကနေ တိုင်းတယ်
- ဒါကို ချိုးရင် အရောင်းအဝယ် ငြင်းတယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_min_stop_level()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က SYMBOL_TRADE_STOPS_LEVEL ဂုဏ်သတ္တိ နဲ့ Service.get_symbol_integer() ခေါ်တယ်
2. Service က Account.symbol_info_integer() ဆီ ပို့တယ်
3. Account က property enum ပါတဲ့ gRPC တောင်းဆိုမှု ပို့တယ်
4. Terminal က symbol ရဲ့ အနည်းဆုံး stop အဆင့် ယူတယ်
5. point နဲ့ integer တန်ဖိုး ပြန်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## ဘယ်အချိန် သုံးမလဲ

**`get_min_stop_level()` သုံးသင့်ချိန်:**

- order မတင်ခင် SL/TP စစ်
- လုံခြုံတဲ့ SL/TP အကွာ တွက်
- order စစ်တဲ့ ဆုံးဖြတ်ချက် ဆောက်
- အလိုအလျောက် အရောင်းအဝယ် မှာ အမှား မတက်အောင်
- SL/TP ကို broker လိုအပ်ချက် နဲ့ ညှိ

**မသုံးသင့်တဲ့ အချိန်:**

- broker ကန့်သတ် မရှိ (0 ပြန်နေမှာ)
- အနည်းဆုံး အဆင့် သိပြီးသား
- order မှာ SL/TP မသုံး
- SL/TP မပါ market order ပဲ လုပ်

---

## 🔗 ဥပမာ

### ဥပမာ 1: အနည်းဆုံး stop အဆင့် စစ်

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # အနည်းဆုံး stop အဆင့် ယူ
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: stop level အနည်းဆုံး ကန့်သတ် မရှိ")
    else:
        print(f"{symbol}: stop level အနည်းဆုံး = {min_level} points")

        # point ကို ဈေး ပြောင်းဖို့ symbol အချက်အလက် ယူ
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"SL/TP အကွာအဝေး အနည်းဆုံး: {min_distance:.{info.digits}f}")

# Output:
# EURUSD: stop level အနည်းဆုံး = 20 points
# SL/TP အကွာအဝေး အနည်းဆုံး: 0.00020
```

### ဥပမာ 2: order မတင်ခင် SL/TP စစ်

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # လက်ရှိ ဈေး နဲ့ အနည်းဆုံး အဆင့် ယူ
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # လိုချင်တဲ့ SL က ဈေး ကနေ point 10
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # စစ်
    if min_level > 0 and desired_sl_points < min_level:
        print(f"အမှား: SL က ဈေး နဲ့ နီးလွန်း")
        print(f"လိုချင်တာ: {desired_sl_points} points")
        print(f"အနည်းဆုံး: {min_level} points")

        # အနည်းဆုံး အထိ ညှိ
        adjusted_sl = bid - (min_level * info.point)
        print(f"ညှိပြီး SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL စစ်ချက် အောင်")

        # order တင်လို့ ရပြီ
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Output:
# အမှား: SL က ဈေး နဲ့ နီးလွန်း
# လိုချင်တာ: 10 points
# အနည်းဆုံး: 20 points
# ညှိပြီး SL: 1.08412
```

### ဥပမာ 3: လုံခြုံတဲ့ SL/TP တွက်ချက်

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # လိုအပ်ချက် ယူ
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # သုံးသူ က SL/TP pip 50 လိုချင်
    desired_pips = 50
    desired_points = desired_pips * 10  # point 500

    # အနည်းဆုံး နဲ့ ယှဉ်ပြီး စစ်
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"{desired_pips} ကနေ {actual_points/10} pips ကို ညှိပြီး (broker အနည်းဆုံး)")

    # BUY order အတွက် SL/TP တွက်
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"ဝင်ဈေး: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # order တင်
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"order တင်ပြီး: {ticket}")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: point နဲ့ pip ကို ရော**
```python
# အမှား: min_level က point၊ pip မဟုတ်
min_level = await sugar.get_min_stop_level("EURUSD")
# 20 ပြန်လာ (point)၊ 2 (pip) မဟုတ်

# point 20 အစား pip 20 ဝေးအောင် SL ထားမိ
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # မှား! အရမ်း ဝေး
```

**ဖြေရှင်းနည်း:** point ကို တိုက်ရိုက် သုံးပါ
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# မှန်: min_level က point နဲ့ ပြီးသား
sl = bid - (min_level * info.point)
```

**အမှား 2: သုည ကို မစစ်**
```python
# အနည်းဆုံး အမြဲ ရှိမယ် လို့ ယူဆ
min_level = await sugar.get_min_stop_level("EURUSD")

# 0 ပြန်ရင် အနည်းဆုံး မလို
# စစ်တဲ့ ကုဒ် က မအောင်မြင်နိုင်
if desired_points < min_level:  # min_level=0 ဆိုရင် အမြဲ False
    print("နီးလွန်း")
```

**ဖြေရှင်းနည်း:** သုည ကို သေချာ စစ်ပါ
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"နီးလွန်း၊ အနည်းဆုံး က {min_level} points")
```

**အမှား 3: လက်ရှိ ဈေး အစား ဖွင့်ဈေး သုံး**
```python
# အမှား: အနည်းဆုံး က လက်ရှိ ဈေး ကနေ၊ အဝင် ဈေး မဟုတ်
open_price = 1.08500
sl = open_price - (min_level * info.point)

# လက်ရှိ ဈေး ရွေ့သွားရင် ဒီ SL က အနည်းဆုံး ကို ချိုးနိုင်
```

**ဖြေရှင်းနည်း:** အမြဲ လက်ရှိ ဈေးကွက် ဈေး သုံးပါ
```python
# BUY position အတွက် (BID နဲ့ စစ်)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# SELL position အတွက် (ASK နဲ့ စစ်)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## အကြံပြုချက်

**အကြံ 1: SL/TP စစ်တဲ့ အကူ**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """SL/TP က အကွာအဝေး အနည်းဆုံး ပြည့်မပြည့် စစ်။"""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # ကန့်သတ် မရှိ

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # SL စစ်
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL နီးလွန်း: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # TP စစ်
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP နီးလွန်း: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# သုံးပုံ
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # point 10

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**အကြံ 2: အနည်းဆုံး အထိ အလိုအလျောက် ညှိ**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """SL/TP က အနည်းဆုံး လိုအပ်ချက် ပြည့်အောင် လုပ်။"""
    min_level = await sugar.get_min_stop_level(symbol)

    # လိုချင်တာ နဲ့ အနည်းဆုံး ထဲက ပိုကြီးတာ သုံး
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"{desired_points} ကနေ {actual_points} points ကို ညှိပြီး (broker အနည်းဆုံး)")

    return actual_points

# သုံးပုံ
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**အကြံ 3: point ကို ဈေး ပြောင်းတဲ့ အကူ**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """အကွာအဝေး အနည်းဆုံး ပြည့်အောင် SL/TP ဈေး တွက်။"""
    # အနည်းဆုံး ယူပြီး ညှိ
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# သုံးပုံ
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"ဝင်ဈေး: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_symbol_info](get_symbol_info.md) - point တန်ဖိုး အပါ symbol ပါရာမီတာ ယူ
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP နဲ့ BUY ဖွင့်
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - position ရဲ့ SL/TP ပြင်
