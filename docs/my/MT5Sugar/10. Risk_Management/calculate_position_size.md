# position အရွယ်အစား တွက် (`calculate_position_size`)

> **Sugar မက်သဒ်:** အကောင့် အန္တရာယ် ရာခိုင်နှုန်း နဲ့ stop loss အပေါ် မူတည်ပြီး သင့်တော်တဲ့ position အရွယ်အစား တွက်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **ပြန်လာတဲ့ တန်ဖိုး:** lot နဲ့ position အရွယ်အစား (float)
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ဟုတ် | - | အရောင်းအဝယ် symbol (ဥပမာ "EURUSD") |
| `risk_percent` | `float` | ဟုတ် | - | balance ရဲ့ ရာခိုင်နှုန်း အဖြစ် အန္တရာယ် (ဥပမာ 2% ဆို 2.0) |
| `sl_pips` | `float` | ဟုတ် | - | pip နဲ့ Stop Loss အကွာ |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `float` | symbol ကန့်သတ် နဲ့ ညှိပြီးသား၊ lot နဲ့ သင့်တော်တဲ့ position အရွယ်အစား |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- ပုံသေ အန္တရာယ် ရာခိုင်နှုန်း အပေါ် မူတည်ပြီး position အရွယ်အစား တွက်တယ်
- ပုံမှန် forex အန္တရာယ် စီမံ ပုံသေနည်း သုံးတယ်
- symbol ရဲ့ volume ကန့်သတ် နဲ့ အလိုအလျောက် ညှိတယ်
- order မှာ သုံးလို့ရတဲ့ volume ပြန်တယ်

**အဓိက လုပ်ပုံ:**

- ပုံသေနည်း: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- pip တန်ဖိုး တွက်ပုံ: `point × 10 × contract_size`
- symbol ရဲ့ volume_step အထိ ညှိတယ်
- volume_min နဲ့ volume_max ကြား ညှပ်တယ်
- လက်ရှိ အကောင့် balance အပေါ် မူတည်တယ်

**အန္တရာယ် စီမံ ပုံသေနည်း:**

1. အကောင့် ငွေကြေး နဲ့ အန္တရာယ် ပမာဏ တွက်
2. 1 lot အတွက် pip တန်ဖိုး တွက်
3. volume = risk_amount / (sl_pips × pip_value) တွက်
4. symbol ကန့်သတ် အထိ ညှိပြီး ညှပ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က လက်ရှိ balance ယူဖို့ get_balance() ခေါ်တယ်
2. Sugar က symbol ပါရာမီတာ အတွက် get_symbol_info() ခေါ်တယ်
3. Sugar က balance နဲ့ risk_percent ကနေ risk_amount တွက်တယ်
4. Sugar က point နဲ့ contract_size သုံးပြီး pip_value တွက်တယ်
5. Sugar က ပုံသေနည်း နဲ့ ကုန်ကြမ်း volume တွက်တယ်
6. Sugar က volume ကို volume_step အထိ ညှိတယ်
7. Sugar က volume_min နဲ့ volume_max ကြား ညှပ်တယ်
8. နောက်ဆုံး volume ပြန်ပေးတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- သုံးတယ်: get_balance (စာကြောင်း 386), get_symbol_info (စာကြောင်း 1615)

---

## ဘယ်အချိန် သုံးမလဲ

**`calculate_position_size()` သုံးသင့်ချိန်:**

- ပုံသေ ရာခိုင်နှုန်း အန္တရာယ် စီမံ ကို အကောင်အထည် ဖော်
- အလိုအလျောက် အရောင်းအဝယ် စနစ် ဆောက်
- လုံခြုံတဲ့ position အရွယ်အစား တွက်
- အန္တရာယ် အပေါ် မူတည်တဲ့ position အရွယ်အစား
- ငွေ စီမံ စည်းမျဉ်း လိုက်

**မသုံးသင့်တဲ့ အချိန်:**

- ပုံသေ lot အရွယ်အစား သုံး
- position အရွယ်အစား ကို ကိုယ်တိုင် သတ်
- stop loss မသုံး
- ပိုရှုပ်တဲ့ အန္တရာယ် တွက်ချက် လို
- position အရွယ်အစား ကြိုသတ်ပြီး

---

## 🔗 ဥပမာ

### ဥပမာ 1: အရောင်းအဝယ် တစ်ခု ကို အန္တရာယ် 2%

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # အရောင်းအဝယ် တစ်ခု ကို အန္တရာယ် 2%
    sl_pips = 50  # SL pip 50

    # position အရွယ် တွက်
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # အကောင့် အချက်အလက် ယူ
    balance = await sugar.get_balance()

    print(f"အကောင့် balance: ${balance:.2f}")
    print(f"အရောင်းအဝယ် တစ်ခု အန္တရာယ်: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"SL: pip {sl_pips}")
    print(f"position အရွယ်: {volume} lots")

    # တွက်ထားတဲ့ အရွယ် နဲ့ order တင်
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"order တင်ပြီး: {ticket}")

# Output:
# အကောင့် balance: $10000.00
# အရောင်းအဝယ် တစ်ခု အန္တရာယ်: 2.0% = $200.00
# SL: pip 50
# position အရွယ်: 0.4 lots
# order တင်ပြီး: 123456789
```

### ဥပမာ 2: အန္တရာယ် အဆင့် အမျိုးမျိုး

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # အန္တရာယ် အဆင့် အမျိုးမျိုး စမ်း
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"{symbol} အတွက် SL {sl_pips} pip နဲ့ position အရွယ်:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  အန္တရာယ် {risk_pct}%: {volume} lots")

# Output:
# EURUSD အတွက် SL 30 pip နဲ့ position အရွယ်:
#   အန္တရာယ် 0.5%: 0.17 lots
#   အန္တရာယ် 1.0%: 0.33 lots
#   အန္တရာယ် 2.0%: 0.67 lots
#   အန္တရာယ် 5.0%: 1.67 lots
```

### ဥပမာ 3: ကျပ်တဲ့ stop နဲ့ ကျယ်တဲ့ stop

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # SL အရွယ် အမျိုးမျိုး
    stop_losses = [20, 50, 100, 200]

    print(f"အန္တရာယ် {risk_percent}% မှာ position အရွယ်:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  SL {sl_pips} pip: {volume} lots")

# Output:
# အန္တရာယ် 2.0% မှာ position အရွယ်:
#   SL 20 pip: 1.0 lots
#   SL 50 pip: 0.4 lots
#   SL 100 pip: 0.2 lots
#   SL 200 pip: 0.1 lots
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: pip အစား point သုံး**
```python
# အမှား: sl_pips က pip လိုချင်တယ်၊ point မဟုတ်
sl_points = 200  # point 200 = EURUSD အတွက် pip 20

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# pip 20 အစား pip 200 အတွက် တွက်၊ volume က 10 ဆ ပိုသေး
```

**ဖြေရှင်းနည်း:** point ကို pip ပြောင်းပါ
```python
sl_points = 200
sl_pips = sl_points / 10  # pip 20

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**အမှား 2: အနည်းဆုံး volume ကို မစစ်**
```python
# SL တင်းလွန်း ဒါမှမဟုတ် အန္တရာယ် နည်းရင် volume က အနည်းဆုံး အောက် ဖြစ်နိုင်
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# တွက်ရင် 0.001 ဖြစ်ပေမဲ့ volume_min (0.01) ပြန်လာ
```

**ဖြေရှင်းနည်း:** ပြန်လာတာ ကို စစ်ပါ
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"သတိ: volume အနည်းဆုံး {volume} သုံးနေ")
    print("အန္တရာယ် % တိုး ဒါမှမဟုတ် SL ချဲ့ စဉ်းစားပါ")
```

**အမှား 3: အရောင်းအဝယ် လုပ်နေတုန်း balance ပြောင်း**
```python
# အစ balance အပေါ် မူတည်ပြီး volume တွက်ထား
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# အရောင်းအဝယ် အချို့ ပြီးရင် balance ပြောင်း
# ဒါပေမဲ့ volume တွက်ဟောင်း သုံးနေ
await sugar.buy_market("EURUSD", volume=volume)  # 2% ထက် ပို ဒါမှမဟုတ် နည်း အန္တရာယ် ဖြစ်နိုင်
```

**ဖြေရှင်းနည်း:** အရောင်းအဝယ် တစ်ခုချင်း မလုပ်ခင် ပြန်တွက်ပါ
```python
# အရောင်းအဝယ် တစ်ခုချင်း မလုပ်ခင် အမြဲ အသစ် တွက်
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# ချက်ချင်း သုံး
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## အကြံပြုချက်

**အကြံ 1: စစ်ဆေး ပါတဲ့ လုံခြုံ position အရွယ်အစား**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """စစ်ချက် နဲ့ position အရွယ် တွက်။"""
    # တွက်
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # ကန့်သတ် ယူ
    info = await sugar.get_symbol_info(symbol)

    # အနည်းဆုံး ရောက်သလား စစ်
    if volume == info.volume_min:
        print(f"သတိ: volume အနည်းဆုံး {volume} မှာ ရောက်နေ")
        print(f"တကယ့် အန္တရာယ် က {risk_pct}% ထက် ပိုနိုင်")

    # အများဆုံး ရောက်သလား စစ်
    if volume == info.volume_max:
        print(f"သတိ: volume အများဆုံး {volume} မှာ ရောက်နေ")
        print(f"အန္တရာယ် က {risk_pct}% ကျော် - အန္တရာယ် လျှော့ ဒါမှမဟုတ် SL ချဲ့")

    return volume

# သုံးပုံ
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**အကြံ 2: ဒေါ်လာ အန္တရာယ် အမှန် တွက်**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """ဒေါ်လာ အန္တရာယ် တွက်ပြီး ပြ။"""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # symbol အချက်အလက် ယူ
    info = await sugar.get_symbol_info(symbol)

    # pip တန်ဖိုး တွက်
    pip_value = info.point * 10 * info.contract_size

    # ဒေါ်လာ အန္တရာယ် တွက်
    dollar_risk = sl_pips * pip_value * volume

    print(f"balance: ${balance:.2f}")
    print(f"အန္တရာယ်: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"volume: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"တကယ့် အန္တရာယ်: ${dollar_risk:.2f}")

# သုံးပုံ
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**အကြံ 3: position အများ ဆီ အန္တရာယ် ခွဲ**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """အန္တရာယ် စုစုပေါင်း ကို position အများ မှာ ခွဲ။"""
    # အန္တရာယ် ကို ညီတူ ခွဲ
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# သုံးပုံ
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# position တစ်ခုချင်း အန္တရာယ် 2% (6% / position 3)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [calculate_required_margin](calculate_required_margin.md) - position အတွက် margin တွက်
- [can_open_position](can_open_position.md) - position ဖွင့်လို့ရသလား စစ်
- [get_balance](../2.%20Account_Properties/get_balance.md) - အကောင့် balance ယူ
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - symbol ပါရာမီတာ ယူ
