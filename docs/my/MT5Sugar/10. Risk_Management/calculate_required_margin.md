# လိုအပ်တဲ့ margin တွက် (`calculate_required_margin`)

> **Sugar မက်သဒ်:** ပေးထားတဲ့ ပါရာမီတာ နဲ့ position ဖွင့်ဖို့ လိုတဲ့ margin တွက်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **ပြန်လာတဲ့ တန်ဖိုး:** အကောင့် ငွေကြေး နဲ့ လိုအပ်တဲ့ margin (float)
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ဟုတ် | - | အရောင်းအဝယ် symbol (ဥပမာ "EURUSD") |
| `volume` | `float` | ဟုတ် | - | lot နဲ့ position volume |
| `order_type` | `Optional[int]` | မဟုတ် | `None` | order အမျိုးအစား enum (မပေးရင် BUY) |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `float` | အကောင့် ငွေကြေး နဲ့ လိုအပ်တဲ့ margin (ဥပမာ USD) |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- position ဖွင့်ဖို့ လိုတဲ့ margin တွက်တယ်
- MT5 ထဲက margin တွက်ချက် ကို သုံးတယ်
- leverage နဲ့ symbol သတ်မှတ်ချက် ကို ထည့်တွက်တယ်
- အကောင့် ငွေကြေး နဲ့ ပမာဏ ပြန်တယ်

**အဓိက လုပ်ပုံ:**

- အမျိုးအစား မပေးရင် BUY order ကို မူလ သုံးတယ်
- လက်ရှိ ဈေးကွက် ဈေး သုံးတယ် (BUY ဆို ASK၊ SELL ဆို BID)
- တွက်ပုံ: `margin = (volume × contract_size × price) / leverage`
- Service အလွှာ ကို ကျော်ပြီး Account ကို တိုက်ရိုက် ခေါ်တယ်
- MT5 က ပြန်တဲ့ margin လိုအပ်ချက် အမှန်

**ပုံသေနည်း:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.calculate_required_margin()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ calls
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က လက်ရှိ ဈေး အတွက် Service.get_symbol_tick() ခေါ်တယ်
2. Sugar က order_type အလိုက် ဈေး သတ်တယ် (BUY ဆို ASK၊ SELL ဆို BID)
3. Sugar က symbol, type, volume, price ပါတဲ့ OrderCalcMarginRequest ဆောက်တယ်
4. Sugar က Service ကနေ Account instance ယူတယ်
5. Sugar က Account.order_calc_margin() ကို တိုက်ရိုက် ခေါ်တယ်
6. Account က margin တွက်တဲ့ gRPC တောင်းဆိုမှု ပို့တယ်
7. Terminal က margin လိုအပ်ချက် အတိအကျ တွက်တယ်
8. margin တန်ဖိုး ကို float အဖြစ် ပြန်ပေးတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## ဘယ်အချိန် သုံးမလဲ

**`calculate_required_margin()` သုံးသင့်ချိန်:**

- အရောင်းအဝယ် မလုပ်ခင် margin လုံလောက်သလား စစ်
- တတ်နိုင်တဲ့ အများဆုံး position အရွယ်အစား တွက်
- အန္တရာယ် စီမံ တွက်ချက်
- အရောင်းအဝယ် မလုပ်ခင် စစ်ဆေး
- margin level စောင့်ကြည့်

**မသုံးသင့်တဲ့ အချိန်:**

- margin အတိအကျ မလို (ခန့်မှန်း သုံး)
- margin ခန့်မှန်း သိပြီးသား
- margin ကန့်သတ် မခံ
- မြန်နှုန်း က အရေးကြီး

---

## 🔗 ဥပမာ

### ဥပမာ 1: အရောင်းအဝယ် မလုပ်ခင် margin စစ်

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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
    volume = 1.0

    # လိုတဲ့ margin တွက်
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # ရနိုင်တဲ့ margin ယူ
    free_margin = await sugar.get_free_margin()

    print(f"လိုတဲ့ margin: ${margin_needed:.2f}")
    print(f"ရနိုင်တဲ့ margin: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("margin လုံလောက်တယ် - position ဖွင့်မယ်")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"order ဖွင့်ပြီး: {ticket}")
    else:
        print("margin မလုံလောက်")
        shortage = margin_needed - free_margin
        print(f"လိုသေး: ${shortage:.2f}")

# Output:
# လိုတဲ့ margin: $1084.32
# ရနိုင်တဲ့ margin: $5000.00
# margin လုံလောက်တယ် - position ဖွင့်မယ်
# order ဖွင့်ပြီး: 123456789
```

### ဥပမာ 2: တတ်နိုင်တဲ့ အများဆုံး volume တွက်

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ရနိုင်တဲ့ margin ယူ
    free_margin = await sugar.get_free_margin()

    print(f"ရနိုင်တဲ့ margin: ${free_margin:.2f}")

    # အများဆုံး volume ကို တစ်ဝက်စီ ရှာ
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # symbol step အတိုင်း ညှိ
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"တတ်နိုင်တဲ့ volume အများဆုံး: {best_volume} lots")
    print(f"လိုတဲ့ margin: ${margin_for_best:.2f}")

# Output:
# ရနိုင်တဲ့ margin: $5000.00
# တတ်နိုင်တဲ့ volume အများဆုံး: 4.61 lots
# လိုတဲ့ margin: $4998.23
```

### ဥပမာ 3: symbol အမျိုးမျိုး ရဲ့ margin နှိုင်း

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"lot {volume} အတွက် လိုတဲ့ margin:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # ရနိုင်တဲ့ margin ယူ
    free_margin = await sugar.get_free_margin()
    print(f"\nရနိုင်တဲ့ margin: ${free_margin:.2f}")

    # အသက်သာဆုံး symbol ရှာ
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nအရောင်းအဝယ် အသက်သာဆုံး: {cheapest} (${margins[cheapest]:.2f})")

# Output:
# lot 1.0 အတွက် လိုတဲ့ margin:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# ရနိုင်တဲ့ margin: $5000.00
#
# အရောင်းအဝယ် အသက်သာဆုံး: EURUSD ($1084.32)
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: ရှိပြီးသား position ကို ထည့်မတွက်**
```python
# အမှား: free margin က ဖွင့်ထားတဲ့ position ကို ထည့်တွက်ပြီးသား
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# ဒါ မှန်တယ် - free_margin က ဖွင့်ထားတဲ့ position ကြောင့် လျော့ပြီးသား
if margin_needed <= free_margin:
    # ဖွင့်လို့ ရပြီ
```

**အမှား 2: margin တွက်ဟောင်း သုံး**
```python
# အမှား: ဈေး ပြောင်းရင် margin လည်း ပြောင်း
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# margin တွက်တာ အခု ဟောင်းနေပြီ
if margin <= free_margin:  # margin တန်ဖိုး အဟောင်း
    await sugar.buy_market("EURUSD", volume=1.0)
```

**ဖြေရှင်းနည်း:** အရောင်းအဝယ် မလုပ်ခင် ချက်ချင်း တွက်ပါ
```python
# အရောင်းအဝယ် မလုပ်ခင် ချက်ချင်း margin အသစ် တွက်
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # ချက်ချင်း order တင်
    await sugar.buy_market("EURUSD", volume=1.0)
```

**အမှား 3: order_type ပါရာမီတာ ကို လျစ်လျူ**
```python
# အများအားဖြင့် BUY/SELL margin တူတယ်
# ဒါပေမဲ့ symbol တချို့ က ဦးတည်ချက် အလိုက် margin မတူနိုင်

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# မပေးရင် BUY
```

**ဖြေရှင်းနည်း:** လိုရင် order အမျိုးအစား သတ်ပါ
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# BUY အတွက်
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# SELL အတွက်
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## အကြံပြုချက်

**အကြံ 1: margin စစ်တဲ့ အကူ**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """position အတွက် margin လုံလောက်သလား စစ်။"""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"margin မလုံလောက်: လို ${margin_needed:.2f}, "
            f"ရှိ ${free_margin:.2f}, လိုသေး ${shortage:.2f}"
        )

    return True

# သုံးပုံ
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"ဖွင့်လို့ မရ: {e}")
```

**အကြံ 2: အရောင်းအဝယ် ပြီးရင် margin level တွက်**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """အရောင်းအဝယ် ပြီးရင် margin level ဘယ်လို ပြောင်းမလဲ ပြ။"""
    # လက်ရှိ အခြေအနေ
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # ထပ်လိုတဲ့ margin တွက်
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # အရောင်းအဝယ် ပြီးရင် ဖြစ်လာမယ့် အခြေအနေ
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("လက်ရှိ အခြေအနေ:")
    print(f"  margin: ${margin:.2f}")
    print(f"  free margin: ${free_margin:.2f}")
    print(f"  margin level: {margin_level:.2f}%")

    print(f"\n{symbol} lot {volume} ဖွင့်ပြီးရင်:")
    print(f"  margin: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  free margin: ${new_free_margin:.2f}")
    print(f"  margin level: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nသတိ: margin level က 100% အောက် ကျမယ်!")

# သုံးပုံ
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**အကြံ 3: ပစ်မှတ် margin level အတွက် သင့်တော် volume ရှာ**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """margin level ပစ်မှတ် မပျက်အောင် volume တွက်။"""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # ထပ်သုံးလို့ရတဲ့ အများဆုံး margin တွက်
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"margin level ပစ်မှတ် အောက် ရောက်ပြီးသား")
        return 0.0

    # volume ကို တစ်ဝက်စီ ရှာ
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # symbol step အတိုင်း ညှိ
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# သုံးပုံ
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"margin level 200% ထိန်းဖို့ လုံခြုံတဲ့ volume: {volume} lots")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - ရနိုင်တဲ့ margin ယူ
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - margin level ရာခိုင်နှုန်း ယူ
- [can_open_position](can_open_position.md) - position ဖွင့်လို့ရသလား စစ်
- [calculate_position_size](calculate_position_size.md) - အန္တရာယ် နဲ့ position အရွယ်အစား တွက်
