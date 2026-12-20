# குறைந்தபட்ச stop level-ஐப் பெறுதல் (`get_min_stop_level`)

> Stop Loss, Take Profit ஆகியவற்றுக்கு அனுமதிக்கப்பட்ட குறைந்தபட்சத் தொலைவை point அலகில் வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_min_stop_level(symbol)`
* **திருப்பும் மதிப்பு:** குறைந்தபட்ச SL/TP தொலைவு, point அலகில் (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ஆம் | - | வர்த்தகக் குறியீடு (எ.கா., `EURUSD`) |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `int` | குறைந்தபட்ச SL/TP தொலைவு (point அலகில்). `0` என்றால் சேவையகம் ஒரு நிலையான தொலைவைத் தெரிவிக்கவில்லை. |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- விலைக்கும் SL/TP-க்கும் இடையிலான குறைந்தபட்ச அனுமதிக்கப்பட்ட தூரத்தைப் பெறுகிறது
- மதிப்பை points-இல் திருப்புகிறது; pips-இல் அல்ல
- SL/TP அமைப்பைச் சரிபார்க்கப் பயன்படும்
- Broker நிர்ணயிக்கும் வரம்பு

**முக்கிய அம்சங்கள்:**

- குறைந்தபட்ச வரம்பு இல்லையெனில் 0 திருப்பும்
- மதிப்பு points-இல் உள்ளது (EURUSD: 1 point = 0.00001)
- SL, TP இரண்டுக்கும் ஒரே குறைந்தபட்ச வரம்பு பொருந்தும்
- திறந்த விலையிலிருந்து அல்ல, தற்போதைய விலையிலிருந்து அளவிடப்படும்
- இதை மீறினால் trade நிராகரிக்கப்படும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_min_stop_level()
    ↓ அழைக்கிறது
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ அழைக்கிறது
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**அழைப்பு வரிசை:**

1. Sugar, `SYMBOL_TRADE_STOPS_LEVEL` பண்பின் மதிப்பைப் பெற `Service.get_symbol_integer()` செயல்முறையை அழைக்கிறது.
2. Service, `Account.symbol_info_integer()`-க்கு அனுப்புகிறது
3. Account, பண்பைத் தேர்ந்தெடுக்கும் enum மதிப்புடன் gRPC கோரிக்கையை அனுப்புகிறது.
4. Terminal, symbol-இன் குறைந்தபட்ச stop level-ஐப் பெறுகிறது
5. முழு எண்ணாக points-இல் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## எப்போது பயன்படுத்துவது?

**`get_min_stop_level()` எப்போது பயன்படுத்துவது:**

- Order வைக்கும் முன் SL/TP-ஐச் சரிபார்க்கும்போது
- பொருத்தமான SL/TP தூரங்களைக் கணக்கிடும்போது
- Order validation logic உருவாக்கும்போது
- Automated trading-இல் error தடுப்புக்கு
- Broker தேவைகளுக்கு ஏற்ப SL/TP மாற்றும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- Broker வரம்பு விதிக்காவிட்டால் 0 திருப்பும்
- குறைந்தபட்ச level ஏற்கெனவே தெரிந்திருந்தால்
- Orders-இல் SL/TP பயன்படுத்தாவிட்டால்
- SL/TP இல்லாத market orders மட்டும் பயன்படுத்தினால்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: குறைந்தபட்ச stop level-ஐச் சரிபார்த்தல்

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

    # குறைந்தபட்ச stop level-ஐப் பெறவும்
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: நிலையான குறைந்தபட்ச SL/TP தொலைவு தெரிவிக்கப்படவில்லை")
    else:
        print(f"{symbol}: குறைந்தபட்ச SL/TP தொலைவு: {min_level} point")

        # point தொலைவை விலை அலகுக்கு மாற்ற, குறியீட்டின் தகவலைப் பெறுங்கள்.
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"குறைந்தபட்ச SL/TP தூரம்: {min_distance:.{info.digits}f}")

# வெளியீடு:
# EURUSD: குறைந்தபட்ச SL/TP தொலைவு 20 point
# குறைந்தபட்ச SL/TP தொலைவு: 0.00020
```

### எடுத்துக்காட்டு 2: Order வைக்கும் முன் SL/TP-ஐச் சரிபார்த்தல்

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

    # தற்போதைய விலையையும் குறைந்தபட்ச level-ஐயும் பெறவும்
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # விலையிலிருந்து வேண்டிய SL தூரம் 10 points
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # சரிபார்க்கவும்
    if min_level > 0 and desired_sl_points < min_level:
        print(f"பிழை: Stop Loss தற்போதைய விலைக்கு மிக அருகில் உள்ளது")
        print(f"விரும்பியது: {desired_sl_points} points")
        print(f"குறைந்தபட்சம்: {min_level} points")

        # குறைந்தபட்ச அளவிற்கு மாற்றவும்
        adjusted_sl = bid - (min_level * info.point)
        print(f"மாற்றிய SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL சரிபார்ப்பு வெற்றி")

        # Order வைக்கலாம்
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# வெளியீடு:
# பிழை: Stop Loss தற்போதைய விலைக்கு மிக அருகில் உள்ளது.
# கேட்ட தொலைவு: 10 point
# குறைந்தபட்சத் தொலைவு: 20 point
# மாற்றிய Stop Loss: 1.08412
```

### எடுத்துக்காட்டு 3: பொருத்தமான SL/TP கணக்கீடு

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

    # தேவையான வரம்புகளைப் பெறவும்
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # எடுத்துக்காட்டுக்கு SL/TP தொலைவு 50 pip.
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # குறைந்தபட்ச வரம்புடன் ஒப்பிடவும்
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"மாற்றிய அளவு: {desired_pips} pip இலிருந்து {actual_points/10} pip ஆக (தரகரின் குறைந்தபட்சத் தொலைவு)")

    # BUY order-க்கான SL/TP கணக்கிடவும்
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"நிலை திறக்கும் விலை: {ask:.{info.digits}f}")
    print(f"Stop Loss விலை: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"Take Profit விலை: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Order வைக்கவும்
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"ஆர்டர் இடப்பட்டது: {ticket}")
```

---

## பொதுவான தவறுகள்

**தவறு 1: Points மற்றும் pips-ஐக் குழப்புதல்**
```python
# தவறு: min_level points-இல் உள்ளது; pips-இல் அல்ல
min_level = await sugar.get_min_stop_level("EURUSD")
# 20 points திருப்பும்; 2 pips அல்ல

# 20 points-க்குப் பதிலாக 20 pips தூரத்தில் SL அமைத்தல்
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # தவறு! மிகத் தொலைவில் உள்ளது
```

**தீர்வு:** Points-ஐ நேரடியாகப் பயன்படுத்தவும்
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# சரி: min_level ஏற்கெனவே points-இல் உள்ளது
sl = bid - (min_level * info.point)
```

**தவறு 2: பூஜ்ஜியமா எனச் சரிபார்க்காமல் விடுதல்**
```python
# குறைந்தபட்ச வரம்பு எப்போதும் இருக்கும் எனக் கருதுதல்
min_level = await sugar.get_min_stop_level("EURUSD")

# 0 திருப்பினால் குறைந்தபட்ச வரம்பு இல்லை
# Validation logic தோல்வியடையலாம்
if desired_points < min_level:  # min_level=0 என்றால் எப்போதும் False
    print("மிக அருகில் உள்ளது")
```

**தீர்வு:** பூஜ்ஜியமா என நேரடியாகச் சரிபார்க்கவும்
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"மிக அருகில் உள்ளது; குறைந்தபட்சம் {min_level} points")
```

**தவறு 3: தற்போதைய விலைக்குப் பதிலாக open விலையைப் பயன்படுத்துதல்**
```python
# தவறு: குறைந்தபட்ச தூரம் தற்போதைய விலையிலிருந்து; open விலையிலிருந்து அல்ல
open_price = 1.08500
sl = open_price - (min_level * info.point)

# தற்போதைய விலை மாறினால் இந்த SL குறைந்தபட்ச வரம்பை மீறலாம்
```

**தீர்வு:** தற்போதைய சந்தை விலையை எப்போதும் பயன்படுத்தவும்
```python
# BUY position-க்கு BID உடன் ஒப்பிடவும்
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# SELL position-க்கு ASK உடன் ஒப்பிடவும்
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: SL/TP சரிபார்க்க உதவும் முறை**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """SL/TP குறைந்தபட்ச தூர வரம்பைப் பூர்த்தி செய்கிறதா எனச் சரிபார்க்கிறது."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # வரம்பு இல்லை

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # SL-ஐச் சரிபார்க்கவும்
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL மிக அருகில்: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # TP-ஐச் சரிபார்க்கவும்
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP மிக அருகில்: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# பயன்பாடு
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**குறிப்பு 2: குறைந்தபட்ச வரம்பிற்கு தானாக மாற்றவும்**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """SL/TP குறைந்தபட்ச வரம்பைப் பூர்த்தி செய்வதை உறுதிசெய்கிறது."""
    min_level = await sugar.get_min_stop_level(symbol)

    # விரும்பிய அளவு மற்றும் குறைந்தபட்ச அளவில் பெரியதைப் பயன்படுத்தவும்
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"மாற்றிய அளவு: {desired_points} இலிருந்து {actual_points} point ஆக (தரகரின் குறைந்தபட்சத் தொலைவு)")

    return actual_points

# பயன்பாடு
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**குறிப்பு 3: Points-ஐ விலையாக மாற்ற உதவும் முறை**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """குறைந்தபட்ச தூரத்தைப் பின்பற்றி SL/TP விலைகளைக் கணக்கிடுகிறது."""
    # குறைந்தபட்ச அளவைப் பெற்று மாற்றவும்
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

# பயன்பாடு
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"நிலை திறக்கும் விலை: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 மேலும் படிக்க

- [get_symbol_info](get_symbol_info.md) - Point மதிப்பு உட்பட symbol parameters-ஐப் பெறவும்
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP உடன் BUY திறக்கவும்
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - SL/TP மாற்றவும் on position
