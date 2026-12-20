# position ဖွင့်လို့ရသလား (`can_open_position`)

> **Sugar မက်သဒ်:** ပေးထားတဲ့ ပါရာမီတာ နဲ့ position ဖွင့်လို့ရသလား စစ်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.can_open_position(symbol, volume)`
* **ပြန်လာတဲ့ တန်ဖိုး:** (can_open: bool, reason: str) tuple
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ဟုတ် | - | အရောင်းအဝယ် symbol (ဥပမာ "EURUSD") |
| `volume` | `float` | ဟုတ် | - | lot နဲ့ position volume |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `Tuple[bool, str]` | ပထမ: ဖွင့်လို့ရင် True၊ မရင် False။ ဒုတိယ: အကြောင်းရင်း string ("OK" ဒါမှမဟုတ် အမှား ဖော်ပြချက်) |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- တကယ် မတင်ခင် order ကို စစ်တယ်
- margin လိုအပ်ချက် စစ်တယ်
- symbol ရနိုင်သလား စစ်တယ်
- volume ကန့်သတ် စစ်တယ်
- အကြောင်းရင်း ပါတဲ့ စစ်ရလဒ် ပြန်တယ်

**အဓိက လုပ်ပုံ:**

- လက်ရှိ ASK ဈေး မှာ BUY order ကို စမ်းတယ်
- order ကို တကယ် မတင်ဘူး
- MT5 ရဲ့ order_check ကို သုံးတယ်
- tuple ပြန်တယ် (success, message)
- ပြန်ကုဒ် 0 = OK
- သုည မဟုတ်တဲ့ ကုဒ် = စစ်တာ မအောင်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က လက်ရှိ ဈေး အတွက် Service.get_symbol_tick() ခေါ်တယ်
2. Sugar က BUY order ပါတဲ့ MrpcMqlTradeRequest ဆောက်တယ်
3. Sugar က တောင်းဆိုမှု ကို OrderCheckRequest ထဲ ထည့်တယ်
4. Sugar က Service.check_order() ခေါ်တယ်
5. Service က Account.order_check() ဆီ ပို့တယ်
6. Account က order စစ်တဲ့ gRPC တောင်းဆိုမှု ပို့တယ်
7. Terminal က order ပါရာမီတာ ကို စစ်တယ်
8. ကုဒ် နဲ့ မှတ်ချက် ပါတဲ့ ရလဒ် ပြန်တယ်
9. Sugar က tuple ပြန်ပေးတယ် (success: bool, reason: str)

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## ဘယ်အချိန် သုံးမလဲ

**`can_open_position()` သုံးသင့်ချိန်:**
- မတင်ခင် order စစ်
- margin ရနိုင်သလား စစ်
- အရောင်းအဝယ် စနစ် မှာ ကြိုတင် စစ်
- အမှား မတက်အောင်
- လုံခြုံတဲ့ အရောင်းအဝယ် app ဆောက်

**မသုံးသင့်တဲ့ အချိန်:**
- order အောင်မယ် လို့ ယုံပြီးသား
- မြန်နှုန်း က အရေးကြီး (ခေါ်တာ ထပ်တိုး)
- order စစ်တာ က ထပ်နေ
- demo အကောင့် နဲ့ စမ်း

---

## 🔗 ဥပမာ

### ဥပမာ 1: မဖွင့်ခင် စစ်

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # ဖွင့်လို့ရသလား စစ်
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"စစ်ချက် အောင်: {reason}")

        # ဖွင့်လို့ ရပြီ
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"order ဖွင့်ပြီး: {ticket}")
    else:
        print(f"position ဖွင့်လို့ မရ: {reason}")

# Output:
# စစ်ချက် အောင်: OK
# order ဖွင့်ပြီး: 123456789
```

### ဥပမာ 2: အရောင်းအဝယ် မလုပ်ခင် margin စစ်

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # position ကြီးကြီး ဖွင့်ချင်
    desired_volume = 10.0

    # ဖြစ်နိုင်သလား စစ်
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"lot {desired_volume} ဖွင့်လို့ မရ: {reason}")

        # အရွယ် ပိုသေးတာ စမ်း
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"lot {volume} ဖွင့်လို့ ရ")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"ဖွင့်ပြီး: {ticket}")
                break
    else:
        print(f"lot {desired_volume} အပြည့် ဖွင့်လို့ ရ")

# Output:
# lot 10.0 ဖွင့်လို့ မရ: Check failed: code=1
# lot 2.0 ဖွင့်လို့ ရ
# ဖွင့်ပြီး: 123456789
```

### ဥပမာ 3: symbol အများ စစ်

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # symbol အများ စစ်
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("ဘယ် symbol အရောင်းအဝယ် လုပ်လို့ ရလဲ စစ်နေ:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: အောင်")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nအရောင်းအဝယ် လုပ်နိုင် ({len(tradable)}): {tradable}")
    print(f"အရောင်းအဝယ် မလုပ်နိုင် ({len(not_tradable)}): {not_tradable}")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: အမှား စာ အသေးစိတ် မျှော်**
```python
# အမှား: အကြောင်းပြ စာ က အသေးစိတ် မဖြစ်နိုင်
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # "Check failed: code=1" ပဲ ဖြစ်နိုင်
```

**ဖြေရှင်းနည်း:** အခြေအနေ ကို သီးသန့် စစ်ပါ
```python
# margin ကို သီးသန့် စစ်
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"margin မလုံလောက်: လို ${margin_needed:.2f}, ရှိ ${free_margin:.2f}")
```

**အမှား 2: စစ်အောင်ရင် အရောင်းအဝယ် အောင်မယ် ထင်**
```python
# စစ်အောင်ပေမဲ့ order က မအောင်မြင်နိုင်သေး
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # စစ်တာ နဲ့ အကောင်အထည် ကြား ဈေးကွက် အခြေအနေ ပြောင်းနိုင်
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # မအောင်မြင်နိုင်သေး
```

**ဖြေရှင်းနည်း:** order အမှား ကို ကိုင်ပါ
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"စစ်အောင်ပေမဲ့ order မအောင်မြင်နိုင်: {e}")
```

**အမှား 3: BUY order ပဲ စစ်**
```python
# can_open_position က BUY order ပဲ စစ်
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# ဒါပေမဲ့ SELL ဖွင့်ချင်နိုင်
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**ဖြေရှင်းနည်း:** margin စစ်တာ က BUY နဲ့ SELL ကို မခွဲပါ
```python
# margin အတွက် BUY/SELL စစ်တာ က ဆင်တယ်
# volume နဲ့ margin လိုအပ်ချက် တူတယ်
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # ဘယ်ဘက် ဖွင့်ဖွင့် ရမယ်
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## အကြံပြုချက်

**အကြံ 1: လုံခြုံ အရောင်းအဝယ် အထုပ်**
```python
async def safe_buy_market(sugar, symbol, volume):
    """စစ်ချက် နဲ့ BUY position ဖွင့်။"""
    # အရင် စစ်
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"position ဖွင့်လို့ မရ: {reason}")

    # position ဖွင့်
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# သုံးပုံ
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"ဖွင့်ပြီး: {ticket}")
except ValueError as e:
    print(f"အမှား: {e}")
```

**အကြံ 2: အရောင်းအဝယ် လုပ်လို့ရတဲ့ အများဆုံး volume ရှာ**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """ဖွင့်လို့ ရတဲ့ volume အများဆုံး ရှာ။"""
    volume = start_volume

    # အများဆုံး ကို တစ်ဝက်စီ ရှာ
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # တစ်ဝက် စမ်း
        volume = volume / 2

    return 0.01  # အနည်းဆုံး

# သုံးပုံ
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"volume အများဆုံး: {max_vol} lots")
```

**အကြံ 3: အရောင်းအဝယ် မလုပ်ခင် စစ်စာရင်း**
```python
async def validate_trade(sugar, symbol, volume):
    """အရောင်းအဝယ် စစ်ချက် အပြည့်။"""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # စစ် 1: symbol ရှိသလား
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "symbol မရနိုင်"

    # စစ် 2: position ဖွင့်လို့ရသလား
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"စစ်ချက် မအောင်မြင်နိုင်: {reason}"

    # စစ် 3: margin စစ်
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"margin မလုံလောက်: လို ${margin_needed:.2f}, ရှိ ${free_margin:.2f}"

    return checks, "စစ်ချက် အားလုံး အောင်"

# သုံးပုံ
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"စစ်ချက်: {message}")
print(f"စစ်တာ တွေ: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [calculate_required_margin](calculate_required_margin.md) - လိုတဲ့ margin တွက်
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - ရနိုင်တဲ့ margin စစ်
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY position ဖွင့်
- [calculate_position_size](calculate_position_size.md) - လုံခြုံတဲ့ position အရွယ်အစား တွက်
