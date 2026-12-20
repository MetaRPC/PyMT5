# திறந்த positions எண்ணிக்கையைப் பெறுதல் (`count_open_positions`)

> திறந்த வர்த்தக நிலைகளை எண்ணுகிறது. குறியீட்டைக் கொடுத்தால் அந்தக் குறியீட்டின் நிலைகளை மட்டும் எண்ணும்.

**API தகவல்:**

* **முறை:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **திருப்பும் மதிப்பு:** திறந்த வர்த்தக நிலைகளின் எண்ணிக்கை (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | இல்லை | `None` | கொடுத்த குறியீட்டின் நிலைகளை மட்டும் எண்ணும். `None` கொடுத்தால் அனைத்தையும் எண்ணும். |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `int` | திறந்த வர்த்தக நிலைகளின் எண்ணிக்கை. நிலைகள் இல்லாவிட்டால் `0`. |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- திறந்த positions-ஐ எண்ணுகிறது
- தேவைப்பட்டால் symbol மூலம் வடிகட்டுகிறது
- எண்ணிக்கையை integer ஆகத் திருப்புகிறது
- Positions இல்லையெனில் 0 திருப்புகிறது

**முக்கிய அம்சங்கள்:**

- Symbol இல்லை: எல்லா positions-ஐயும் எண்ணும்
- Symbol கொடுத்தால்: அதற்கான positions-ஐ மட்டும் எண்ணும்
- Symbol பொருத்தத்தில் பெரிய, சிறிய எழுத்து வேறுபாடு கவனிக்கப்படும்
- எப்போதும் integer திருப்பும்; None அல்ல

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.count_open_positions()
    ↓ அழைக்கிறது
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**அழைப்பு வரிசை:**

1. Sugar, `Service.get_opened_orders()` அழைக்கிறது
2. Symbol இல்லையெனில் len(position_infos) திருப்புகிறது
3. Symbol கொடுக்கப்பட்டால் பொருந்தும் positions-ஐ எண்ணுகிறது
4. எண்ணிக்கையை integer ஆகத் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## எப்போது பயன்படுத்துவது?

**`count_open_positions()` எப்போது பயன்படுத்துவது:**

- Positions எண்ணிக்கை தேவைப்படும்போது
- வர்த்தக நிலைகளின் அதிகபட்ச எண்ணிக்கையைக் கட்டுப்படுத்தும்போது
- Position எண்ணிக்கையைக் கண்காணிக்கும்போது
- புள்ளிவிவரங்களுக்கும் அறிக்கைகளுக்கும்

**எப்போது பயன்படுத்த வேண்டாம்?**

- Positions உள்ளனவா என மட்டும் பார்க்க `has_open_position()` பயன்படுத்தவும்
- Position விவரங்களுக்கு `get_open_positions()` பயன்படுத்தவும்
- குறிப்பிட்ட position-க்கு `get_position_by_ticket()` பயன்படுத்தவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை position எண்ணிக்கை

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # எல்லா positions-ஐயும் எண்ணவும்
    total = await sugar.count_open_positions()
    print(f"திறந்த வர்த்தக நிலைகள் மொத்தம்: {total}")

    # Symbol வாரியாக எண்ணவும்
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### எடுத்துக்காட்டு 2: வர்த்தக நிலைகளின் அதிகபட்ச எண்ணிக்கையைக் கட்டுப்படுத்துதல்

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # திறக்கும் முன் சரிபார்க்கவும்
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"வர்த்தக நிலை #{ticket} திறக்கப்பட்டது ({current_count + 1}/{max_positions})")
    else:
        print(f"வர்த்தக நிலைகளின் அதிகபட்ச எண்ணிக்கை எட்டப்பட்டது ({max_positions})")
```

### எடுத்துக்காட்டு 3: Symbol வாரியான வரம்புகள்

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # EURUSD positions-ஐ எண்ணவும்
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"{symbol} வர்த்தக நிலை திறக்கப்பட்டது ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"{symbol} குறியீட்டின் நிலை எண்ணிக்கை வரம்பை எட்டிவிட்டது")
```

---

## பொதுவான தவறுகள்

**தவறு 1: Symbol-இல் பெரிய, சிறிய எழுத்து வேறுபாடு**
```python
# தவறு: Symbol-இல் பெரிய, சிறிய எழுத்து வேறுபாடு முக்கியம்
count = await sugar.count_open_positions("eurusd")
# "EURUSD" positions இல்லையெனில் 0 திருப்பும்
```

**தீர்வு:** symbol பெயர்களைப் பெரிய எழுத்துகளில் வழங்கவும்
```python
count = await sugar.count_open_positions("EURUSD")
```

**தவறு 2: 0-க்குப் பதிலாக None எதிர்பார்த்தல்**
```python
# count_open_positions, None அல்ல, 0 திருப்பும்
count = await sugar.count_open_positions()

if count:  # இது செயல்படும் (0 என்பது falsy)
    print("திறந்த வர்த்தக நிலைகள் உள்ளன")
```

**தீர்வு:** நேரடியாக ஒப்பிடவும் அல்லது truthiness பயன்படுத்தவும்
```python
# இரண்டும் செயல்படும்
if count > 0:
    print("திறந்த வர்த்தக நிலைகள் உள்ளன")

if count:
    print("திறந்த வர்த்தக நிலைகள் உள்ளன")
```

**தவறு 3: எண்ணிக்கையைச் சேமிக்காமல் விடுதல்**
```python
# Loop-இல் மீண்டும் மீண்டும் எண்ணுவது திறன் குறைந்தது
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # ஒவ்வொரு முறையும் எல்லா positions-ஐயும் பெறுகிறது
        pass
```

**தீர்வு:** பலமுறை சரிபார்த்தால் எண்ணிக்கையைச் சேமிக்கவும்
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # சேமித்த மதிப்பைப் பயன்படுத்தவும்
        pass
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: மேலும் positions திறக்க முடியுமா எனச் சரிபார்க்கவும்**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """மேலும் எத்தனை positions திறக்கலாம் எனக் கண்டறிகிறது."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# பயன்பாடு
remaining = await get_remaining_capacity(sugar)
print(f"மேலும் {remaining} வர்த்தக நிலைகளைத் திறக்கலாம்")
```

**குறிப்பு 2: Symbol வாரியான பகிர்வை ஆராயவும்**
```python
# குறியீடுகளுக்கு இடையில் நிலைகள் எப்படிப் பகிர்ந்துள்ளன என்று பாருங்கள்.
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} வர்த்தக நிலைகள்")
```

**குறிப்பு 3: எண்ணிக்கை இலக்கை அடையும் வரை காத்திருக்கவும்**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Position எண்ணிக்கை எதிர்பார்த்த அளவை அடையும் வரை காத்திருக்கிறது."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"{current} வர்த்தக நிலைகள் திறந்துள்ளன")
            break

        print(f"காத்திருக்கிறது... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 மேலும் படிக்க

- [has_open_position](has_open_position.md) - Positions உள்ளனவா எனச் சரிபார்க்கவும்
- [get_open_positions](get_open_positions.md) - எல்லா positions-ஐயும் பெறவும்
- [get_positions_by_symbol](get_positions_by_symbol.md) - Symbol-இன் positions-ஐப் பெறவும்
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - அனைத்தையும் மூடவும்
