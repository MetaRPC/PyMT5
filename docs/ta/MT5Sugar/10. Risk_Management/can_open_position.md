# Position திறக்க முடியுமா எனச் சரிபார்த்தல் (`can_open_position`)

> கொடுத்த குறியீட்டிலும் அளவிலும் BUY ஆர்டரை அனுப்ப முடியுமா என்று சேவையகத்திடம் சரிபார்க்கிறது.

**API தகவல்:**

* **முறை:** `sugar.can_open_position(symbol, volume)`
* **திருப்பும் மதிப்பு:** `(can_open: bool, reason: str)` tuple
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ஆம் | - | வர்த்தகக் குறியீடு (எ.கா., `EURUSD`) |
| `volume` | `float` | ஆம் | - | வர்த்தக நிலையின் அளவு (lot அலகில்) |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `Tuple[bool, str]` | முதல் மதிப்பு: திறக்க முடியுமெனில் True; இல்லையெனில் False. இரண்டாவது: காரணத்தைக் குறிக்கும் string ("OK" அல்லது error விளக்கம்) |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- Order வைப்பதற்கு முன் சரிபார்க்கிறது
- Margin தேவைகளைச் சரிபார்க்கிறது
- Symbol கிடைக்கிறதா எனச் சரிபார்க்கிறது
- Volume வரம்புகளைச் சரிபார்க்கிறது
- சரிபார்ப்பு முடிவையும் காரணத்தையும் திருப்புகிறது

**முக்கிய அம்சங்கள்:**

- தற்போதைய ASK விலையில் BUY order-ஐ உருவகப்படுத்துகிறது
- உண்மையில் order வைக்காது
- MT5-இன் order_check function-ஐப் பயன்படுத்துகிறது
- Tuple (success, message) திருப்புகிறது
- Return code 0 = OK
- பூஜ்ஜியம் அல்லாத code = சரிபார்ப்பு தோல்வி

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.can_open_position()
    ↓ அழைக்கிறது
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ அழைக்கிறது
MT5Service.check_order(request)
    ↓ அழைக்கிறது
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**அழைப்பு வரிசை:**

1. Sugar, தற்போதைய விலைக்கு `Service.get_symbol_tick()` அழைக்கிறது
2. Sugar, BUY order உடன் `MrpcMqlTradeRequest` உருவாக்குகிறது
3. Sugar, request-ஐ `OrderCheckRequest`-இல் அமைக்கிறது
4. Sugar, `Service.check_order()` அழைக்கிறது
5. Service, `Account.order_check()`-க்கு அனுப்புகிறது
6. Account, order சரிபார்ப்புக்கான gRPC request அனுப்புகிறது
7. Terminal, order parameters-ஐச் சரிபார்க்கிறது
8. Code, comment உடன் முடிவைத் திருப்புகிறது
9. Sugar, வெற்றியைக் குறிக்கும் `success` மதிப்பையும் அதற்கான `reason` உரையையும் ஒரு tuple-ஆக வழங்குகிறது (`success: bool`, `reason: str`).

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## எப்போது பயன்படுத்துவது?

**`can_open_position()` எப்போது பயன்படுத்துவது:**
- Orders வைக்கும் முன் சரிபார்க்கும்போது
- Margin கிடைக்கிறதா எனச் சரிபார்க்கும்போது
- Trading systems-இல் தொடக்கச் சரிபார்ப்புகளுக்கு
- Error தடுப்புக்கு
- Trading applications உருவாக்கும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**
- Order வெற்றியடையும் என ஏற்கெனவே உறுதியாக இருந்தால்
- செயல்திறன் முக்கியமாக இருந்தால் (இது கூடுதல் call சேர்க்கும்)
- Order validation ஏற்கெனவே செய்யப்பட்டிருந்தால்
- Demo account-இல் சோதிக்கும்போது

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: திறக்கும் முன் சரிபார்த்தல்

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

    # திறக்க முடியுமா எனச் சரிபார்க்கவும்
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"சரிபார்ப்பு வெற்றி: {reason}")

        # திறக்கலாம்
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"வர்த்தக நிலை திறக்கப்பட்டது: {ticket}")
    else:
        print(f"வர்த்தக நிலையைத் திறக்க முடியவில்லை: {reason}")

# வெளியீடு:
# சரிபார்ப்பு வெற்றி. சேவையகப் பதில்: OK
# வர்த்தக நிலை திறக்கப்பட்டது: 123456789
```

### எடுத்துக்காட்டு 2: Trading-க்கு முன் margin சரிபார்த்தல்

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

    # பெரிய position திறக்க விரும்புகிறோம்
    desired_volume = 10.0

    # முடியுமா எனச் சரிபார்க்கவும்
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"திறக்க முடியவில்லை: {desired_volume} lots: {reason}")

        # குறைந்த அளவை முயலவும்
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"திறக்கலாம்: {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"திறக்கப்பட்டது: {ticket}")
                break
    else:
        print(f"முழு அளவையும் திறக்கலாம்: {desired_volume} lots")

# வெளியீடு:
# 10.0 lot திறக்க முடியவில்லை. சரிபார்ப்புக் குறியீடு: 1
# 2.0 lot திறக்கலாம்
# வர்த்தக நிலை திறக்கப்பட்டது: 123456789
```

### எடுத்துக்காட்டு 3: பல symbols-ஐச் சரிபார்த்தல்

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

    # பல symbols-ஐச் சரிபார்க்கவும்
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("ஒவ்வொரு குறியீட்டுக்கும் BUY ஆர்டர் சரிபார்க்கப்படுகிறது:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: சரிபார்ப்பு வெற்றி")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nசரிபார்ப்பில் ஏற்கப்பட்டவை ({len(tradable)}): {tradable}")
    print(f"சரிபார்ப்பில் ஏற்கப்படாதவை ({len(not_tradable)}): {not_tradable}")
```

---

## பொதுவான தவறுகள்

**தவறு 1: விரிவான error messages எதிர்பார்த்தல்**
```python
# தவறு: காரணத்தைக் குறிக்கும் string போதிய விவரம் தராமல் இருக்கலாம்
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # "Check failed: code=1" என்று மட்டும் வரலாம்
```

**தீர்வு:** குறிப்பிட்ட நிபந்தனைகளைத் தனியாகச் சரிபார்க்கவும்
```python
# Margin-ஐத் தனியாகச் சரிபார்க்கவும்
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"போதிய மார்ஜின் இல்லை: தேவை ${margin_needed:.2f}, கிடைப்பது ${free_margin:.2f}")
```

**தவறு 2: சரிபார்ப்பு வெற்றிக்கு உத்தரவாதம் எனக் கருதுதல்**
```python
# சரிபார்ப்பு வெற்றி பெற்றாலும் order தோல்வியடையலாம்
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # சரிபார்ப்புக்கும் execution-க்கும் இடையில் சந்தை நிலை மாறலாம்
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # இருந்தாலும் தோல்வியடையலாம்
```

**தீர்வு:** Order errors-ஐக் கையாளவும்
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"சரிபார்ப்பு வெற்றி பெற்றும் order தோல்வியடைந்தது: {e}")
```

**தவறு 3: BUY orders-ஐ மட்டும் சரிபார்த்தல்**
```python
# can_open_position, BUY orders-ஐ மட்டும் சரிபார்க்கிறது
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# ஆனால் நீங்கள் SELL திறக்க விரும்பலாம்
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**தீர்வு:** Margin சரிபார்ப்பு order திசையைச் சார்ந்ததல்ல
```python
# விற்கும் ஆர்டருக்கு அதற்குரிய மார்ஜினைத் தனியாகச் சரிபார்க்கவும்.
# BUY, SELL மார்ஜின் தேவைகள் குறியீட்டைப் பொறுத்து மாறலாம்.
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # இரு திசைகளிலும் செயல்பட வேண்டும்
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: Trading-ஐச் சரிபார்க்க உதவும் wrapper**
```python
async def safe_buy_market(sugar, symbol, volume):
    """சரிபார்ப்புடன் BUY position திறக்கிறது."""
    # முதலில் சரிபார்க்கவும்
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # Position திறக்கவும்
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# பயன்பாடு
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"திறக்கப்பட்டது: {ticket}")
except ValueError as e:
    print(f"பிழை: {e}")
```

**குறிப்பு 2: Trade செய்யக்கூடிய அதிகபட்ச volume-ஐக் கண்டறியவும்**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """திறக்கக்கூடிய அதிகபட்ச volume-ஐக் கண்டறிகிறது."""
    volume = start_volume

    # அதிகபட்ச அளவை binary search மூலம் கண்டறியவும்
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # பாதி அளவை முயலவும்
        volume = volume / 2

    return 0.01  # Minimum

# பயன்பாடு
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"அதிகபட்ச வர்த்தக அளவு: {max_vol} lots")
```

**குறிப்பு 3: Trade முன் சரிபார்ப்புப் பட்டியல்**
```python
async def validate_trade(sugar, symbol, volume):
    """Trade சரிபார்ப்பை முழுமையாகச் செய்கிறது."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # சரிபார்ப்பு 1: Symbol உள்ளதா
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol not available"

    # சரிபார்ப்பு 2: Position திறக்க முடியுமா
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validation failed: {reason}"

    # சரிபார்ப்பு 3: Margin
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Insufficient margin: ${margin_needed:.2f} needed, ${free_margin:.2f} available"

    return checks, "All checks passed"

# பயன்பாடு
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"சரிபார்ப்பு: {message}")
print(f"சரிபார்ப்புகள்: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 மேலும் படிக்க

- [calculate_required_margin](calculate_required_margin.md) - தேவையான margin-ஐக் கணக்கிடவும்
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - கிடைக்கும் margin-ஐச் சரிபார்க்கவும்
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY position திறக்கவும்
- [calculate_position_size](calculate_position_size.md) - பொருத்தமான position அளவைக் கணக்கிடவும்
