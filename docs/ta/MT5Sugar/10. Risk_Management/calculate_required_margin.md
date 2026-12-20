# தேவையான margin-ஐக் கணக்கிடுதல் (`calculate_required_margin`)

> கொடுத்த அளவுருக்களின்படி ஒரு வர்த்தக நிலையைத் திறக்கத் தேவையான மார்ஜினைக் கணக்கிடுகிறது.

**API தகவல்:**

* **முறை:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **திருப்பும் மதிப்பு:** account நாணயத்தில் தேவையான margin (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ஆம் | - | வர்த்தகக் குறியீடு (எ.கா., `EURUSD`) |
| `volume` | `float` | ஆம் | - | வர்த்தக நிலையின் அளவு (lot அலகில்) |
| `order_type` | `Optional[int]` | இல்லை | `None` | Order type enum (இயல்புநிலை BUY) |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `float` | Account currency-இல் தேவையான margin (எ.கா. USD) |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- Position திறக்கத் தேவையான margin-ஐக் கணக்கிடுகிறது
- MT5-இன் உள்ளமைந்த margin கணக்கீட்டைப் பயன்படுத்துகிறது
- Leverage மற்றும் symbol விவரங்களைக் கணக்கில் கொள்கிறது
- தொகையை account currency-இல் திருப்புகிறது

**முக்கிய அம்சங்கள்:**

- வகை குறிப்பிடாவிட்டால் BUY order பயன்படுத்தும்
- தற்போதைய market விலையைப் பயன்படுத்துகிறது (BUY-க்கு ASK, SELL-க்கு BID)
- Calculation: `margin = (volume × contract_size × price) / leverage`
- Service layer வழியாகச் செல்லாமல் Account-ஐ நேரடியாக அழைக்கிறது
- MT5 வழங்கும் உண்மையான margin தேவையைத் திருப்புகிறது

**சூத்திரம்:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.calculate_required_margin()
    ↓ அழைக்கிறது
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ அழைக்கிறது
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**அழைப்பு வரிசை:**

1. Sugar, தற்போதைய விலைக்கு `Service.get_symbol_tick()` அழைக்கிறது
2. Sugar, `order_type` அடிப்படையில் விலையைத் தேர்ந்தெடுக்கிறது. BUY-க்கு ASK விலையையும் SELL-க்கு BID விலையையும் பயன்படுத்துகிறது.
3. Sugar, symbol, type, volume, price உடன் `OrderCalcMarginRequest` உருவாக்குகிறது
4. Sugar, Service-இலிருந்து Account instance-ஐப் பெறுகிறது
5. Sugar, `Account.order_calc_margin()` நேரடியாக அழைக்கிறது
6. Account, margin கணக்கிட gRPC request அனுப்புகிறது
7. Terminal, துல்லியமான margin தேவையைக் கணக்கிடுகிறது
8. Margin மதிப்பை float ஆகத் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## எப்போது பயன்படுத்துவது?

**`calculate_required_margin()` எப்போது பயன்படுத்துவது:**

- Trading-க்கு முன் போதிய margin உள்ளதா எனச் சரிபார்க்கும்போது
- கிடைக்கும் நிதியில் திறக்கக்கூடிய அதிகபட்ச position அளவைக் கணக்கிடும்போது
- இடர் மேலாண்மை கணக்கீடுகளுக்கு
- Trade செய்வதற்கு முன் சரிபார்ப்புக்கு
- Margin level கண்காணிப்புக்கு

**எப்போது பயன்படுத்த வேண்டாம்?**

- துல்லியமான margin தேவையில்லாவிட்டால் தோராயமான மதிப்பைப் பயன்படுத்தவும்
- தோராயமான margin ஏற்கெனவே தெரிந்திருந்தால்
- Margin வரம்பு பொருட்டல்ல என்றால்
- செயல்திறன் மிக முக்கியமாக இருந்தால்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: Trading-க்கு முன் margin சரிபார்த்தல்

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

    # தேவையான margin-ஐக் கணக்கிடவும்
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # கிடைக்கும் margin-ஐப் பெறவும்
    free_margin = await sugar.get_free_margin()

    print(f"தேவையான மார்ஜின்: ${margin_needed:.2f}")
    print(f"கிடைக்கும் மார்ஜின்: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("போதிய மார்ஜின் உள்ளது. வர்த்தக நிலையைத் திறக்க முயல்கிறது.")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"வர்த்தக நிலை திறக்கப்பட்டது: {ticket}")
    else:
        print("போதிய மார்ஜின் இல்லை")
        shortage = margin_needed - free_margin
        print(f"குறைவான தொகை: ${shortage:.2f}")

# வெளியீடு:
# தேவையான மார்ஜின்: $1084.32
# கிடைக்கும் மார்ஜின்: $5000.00
# போதுமான margin உள்ளது; position திறக்கப்படுகிறது
# வர்த்தக நிலை திறக்கப்பட்டது: 123456789
```

### எடுத்துக்காட்டு 2: கிடைக்கும் நிதியில் அதிகபட்ச volume கணக்கிடுதல்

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

    # கிடைக்கும் margin-ஐப் பெறவும்
    free_margin = await sugar.get_free_margin()

    print(f"கிடைக்கும் மார்ஜின்: ${free_margin:.2f}")

    # இருமத் தேடல் மூலம் அதிகபட்ச வர்த்தக அளவைக் கண்டறியுங்கள்.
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

    # குறியீட்டின் அளவுப் படிநிலைக்கு ஏற்ப வட்டமிடுங்கள்.
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"கிடைக்கும் மார்ஜினில் அதிகபட்ச வர்த்தக அளவு: {best_volume} lots")
    print(f"தேவையான மார்ஜின்: ${margin_for_best:.2f}")

# வெளியீடு:
# கிடைக்கும் மார்ஜின்: $5000.00
# கிடைக்கும் மார்ஜினில் அதிகபட்ச அளவு: 4.61 lots
# தேவையான மார்ஜின்: $4998.23
```

### எடுத்துக்காட்டு 3: வெவ்வேறு symbols-இன் margin-ஐ ஒப்பிடுதல்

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

    print(f"தேவையான மார்ஜின்: {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # கிடைக்கும் margin-ஐப் பெறவும்
    free_margin = await sugar.get_free_margin()
    print(f"\nகிடைக்கும் மார்ஜின்: ${free_margin:.2f}")

    # குறைந்த margin தேவைப்படும் symbol-ஐக் கண்டறியவும்
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nகுறைந்த மார்ஜின் தேவைப்படும் குறியீடு: {cheapest} (${margins[cheapest]:.2f})")

# வெளியீடு:
# 1.0 lot-க்குத் தேவையான மார்ஜின்:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# கிடைக்கும் மார்ஜின்: $5000.00
#
# குறைந்த மார்ஜின் தேவைப்படும் குறியீடு: EURUSD ($1084.32)
```

---

## பொதுவான தவறுகள்

**தவறு 1: ஏற்கெனவே உள்ள positions-ஐக் கணக்கில் கொள்ளாமல் விடுதல்**
```python
# தவறு: Free margin-இல் திறந்த positions ஏற்கெனவே கணக்கில் உள்ளன
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# இது சரி - திறந்த positions காரணமாக free_margin ஏற்கெனவே குறைந்துள்ளது
if margin_needed <= free_margin:
    # திறக்கலாம்
```

**தவறு 2: பழைய margin கணக்கீட்டைப் பயன்படுத்துதல்**
```python
# தவறு: விலை மாறும்போது margin-உம் மாறும்
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Margin கணக்கீடு இப்போது பழையது
if margin <= free_margin:  # முந்தைய margin மதிப்பு
    await sugar.buy_market("EURUSD", volume=1.0)
```

**தீர்வு:** Trading-க்கு உடனே முன் கணக்கிடவும்
```python
# Trade-க்கு உடனே முன் margin-ஐ மீண்டும் கணக்கிடவும்
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # உடனே execute செய்யவும்
    await sugar.buy_market("EURUSD", volume=1.0)
```

**தவறு 3: order_type parameter-ஐப் புறக்கணித்தல்**
```python
# பெரும்பாலும் BUY/SELL margin ஒன்றே
# சில symbols-இல் திசைக்கு ஏற்ப margin மாறலாம்

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# இயல்புநிலை BUY
```

**தீர்வு:** தேவைப்பட்டால் order வகையைக் குறிப்பிடவும்
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# BUY-க்கு
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# SELL-க்கு
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: Margin சரிபார்க்க உதவும் முறை**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Position-க்குப் போதிய margin உள்ளதா எனச் சரிபார்க்கிறது."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Insufficient margin: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# பயன்பாடு
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"திறக்க முடியவில்லை: {e}")
```

**குறிப்பு 2: Trade-க்குப் பிந்தைய margin level-ஐக் கணக்கிடவும்**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Trade-க்குப் பின் margin level எப்படி மாறும் எனக் காட்டுகிறது."""
    # தற்போதைய நிலை
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # கூடுதலாகத் தேவையான margin-ஐக் கணக்கிடவும்
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Trade-க்குப் பிந்தைய உருவகப்படுத்தப்பட்ட நிலை
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("தற்போதைய நிலை:")
    print(f"  பயன்படுத்திய மார்ஜின்: ${margin:.2f}")
    print(f"  கிடைக்கும் மார்ஜின்: ${free_margin:.2f}")
    print(f"  மார்ஜின் அளவு: {margin_level:.2f}%")

    print(f"\n{symbol}-இல் {volume} lot திறந்த பிறகு மதிப்பிட்ட நிலை:")
    print(f"  பயன்படுத்திய மார்ஜின்: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  கிடைக்கும் மார்ஜின்: ${new_free_margin:.2f}")
    print(f"  மார்ஜின் அளவு: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nஎச்சரிக்கை: Margin level 100%-க்குக் கீழே குறையலாம்!")

# பயன்பாடு
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**குறிப்பு 3: இலக்கு margin level-க்கான பொருத்தமான volume-ஐக் கண்டறியவும்**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """இலக்கு margin level-ஐப் பராமரிக்கும் volume-ஐக் கணக்கிடுகிறது."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # அனுமதிக்கப்படும் அதிகபட்ச கூடுதல் margin-ஐக் கணக்கிடவும்
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"ஏற்கெனவே இலக்கு margin level-க்குக் கீழே உள்ளது")
        return 0.0

    # Volume-ஐ binary search மூலம் கண்டறியவும்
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

    # குறியீட்டின் அளவுப் படிநிலைக்கு ஏற்ப வட்டமிடுங்கள்.
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# பயன்பாடு
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"200% margin level வைத்திருக்க ஏற்ற volume: {volume} lots")
```

---

## 📚 மேலும் படிக்க

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - கிடைக்கும் margin-ஐப் பெறவும்
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Margin level சதவீதத்தைப் பெறுதல்
- [can_open_position](can_open_position.md) - Position திறக்க முடியுமா எனச் சரிபார்க்கவும்
- [calculate_position_size](calculate_position_size.md) - Risk அடிப்படையில் position அளவைக் கணக்கிடவும்
