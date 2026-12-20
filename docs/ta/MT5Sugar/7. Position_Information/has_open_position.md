# Positions உள்ளனவா எனச் சரிபார்த்தல் (`has_open_position`)

> ஏதேனும் வர்த்தக நிலை திறந்துள்ளதா என்று சரிபார்க்கிறது. குறியீட்டைக் கொடுத்தால் அதற்குரிய நிலைகளை மட்டும் பார்க்கும்.

**API தகவல்:**

* **முறை:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **திருப்பும் மதிப்பு:** பொருந்தும் திறந்த வர்த்தக நிலை இருந்தால் `True`. இல்லையெனில் `False`.
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | இல்லை | `None` | வர்த்தகக் குறியீடு. `None` கொடுத்தால் எந்தக் குறியீட்டிலாவது திறந்த நிலை உள்ளதா என்று பார்க்கும். |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `bool` | பொருந்தும் திறந்த நிலை இருந்தால் `True`. இல்லையெனில் `False`. |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- திறந்த positions ஏதேனும் உள்ளனவா எனச் சரிபார்க்கிறது
- தேவைப்பட்டால் symbol மூலம் வடிகட்டுகிறது
- Boolean (True/False) திருப்புகிறது
- முழு விவரங்களையும் பெறாமல் விரைவாகச் சரிபார்க்கிறது

**முக்கிய அம்சங்கள்:**

- Symbol இல்லை: எந்த position திறந்திருந்தாலும் கண்டறியும்
- Symbol கொடுத்தால்: அதற்கான positions-ஐ மட்டும் சரிபார்க்கும்
- Symbol பொருத்தத்தில் பெரிய, சிறிய எழுத்து வேறுபாடு கவனிக்கப்படும்
- Positions இல்லையெனில் False திருப்பும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.has_open_position()
    ↓ அழைக்கிறது
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**அழைப்பு வரிசை:**

1. Sugar, `Service.get_opened_orders()` அழைக்கிறது
2. Symbol இல்லையெனில் position_infos நீளம் > 0 எனச் சரிபார்க்கிறது
3. Symbol கொடுக்கப்பட்டால் அதற்குப் பொருந்தும் position உள்ளதா எனச் சரிபார்க்கிறது
4. கிடைத்தால் True; இல்லையெனில் False திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## எப்போது பயன்படுத்துவது?

**`has_open_position()` எப்போது பயன்படுத்துவது:**

- செயல்களுக்கு முன் positions உள்ளனவா என விரைவாகச் சரிபார்க்கும்போது
- செயலுக்கு முன் positions இல்லை என உறுதிசெய்யும்போது
- Positions அடிப்படையில் நிபந்தனைகளை அமைக்கும்போது
- தொடங்கும் முன் சரிபார்ப்புகளுக்கு

**எப்போது பயன்படுத்த வேண்டாம்?**

- Position எண்ணிக்கைக்கு `count_open_positions()` பயன்படுத்தவும்
- Position விவரங்களுக்கு `get_open_positions()` பயன்படுத்தவும்
- குறிப்பிட்ட position-க்கு `get_position_by_ticket()` பயன்படுத்தவும்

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

    # Positions இல்லையெனில் மட்டும் திறக்கவும்
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"வர்த்தக நிலை #{ticket} திறக்கப்பட்டது")
    else:
        print("ஏற்கெனவே திறந்த நிலைகள் உள்ளன. புதிய நிலை திறக்கப்படாது.")
```

### எடுத்துக்காட்டு 2: Symbol வாரியான சரிபார்ப்பு

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # குறிப்பிட்ட symbol-ஐச் சரிபார்க்கவும்
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD-இன் திறந்த வர்த்தக நிலைகள்: {'உள்ளன' if has_eurusd else 'இல்லை'}")
    print(f"GBPUSD வர்த்தக நிலைகள்: {'உள்ளன' if has_gbpusd else 'இல்லை'}")

    # EURUSD இல்லையெனில் மட்டும் திறக்கவும்
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### எடுத்துக்காட்டு 3: அனைத்தும் மூடப்படும் வரை காத்திருத்தல்

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # எல்லா positions-ஐயும் மூடவும்
    await sugar.close_all_positions()

    print("எல்லா நிலைகளும் மூடப்படும் வரை காத்திருக்கிறது...")

    # Positions எதுவும் இல்லாத வரை காத்திருக்கவும்
    while await sugar.has_open_position():
        print("இன்னும் சில நிலைகள் திறந்துள்ளன...")
        await asyncio.sleep(2)

    print("எல்லா நிலைகளும் மூடப்பட்டன")
```

---

## பொதுவான தவறுகள்

**தவறு 1: Symbol-இல் பெரிய, சிறிய எழுத்து வேறுபாடு**
```python
# தவறு: Symbol-இல் பெரிய, சிறிய எழுத்து வேறுபாடு முக்கியம்
has_pos = await sugar.has_open_position("eurusd")
# இந்தச் சிற்றெழுத்துக் குறியீடு பொருந்தாவிட்டால் False கிடைக்கும்.
```

**தீர்வு:** symbol பெயர்களைப் பெரிய எழுத்துகளில் வழங்கவும்
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**தவறு 2: எண்ணிக்கையுடன் குழப்புதல்**
```python
# has_open_position, எண்ணிக்கையை அல்ல, bool-ஐத் திருப்பும்
if await sugar.has_open_position():
    # எத்தனை positions உள்ளன எனத் தெரியாது
    pass
```

**தீர்வு:** எண்ணிக்கை தேவைப்பட்டால் count பயன்படுத்தவும்
```python
count = await sugar.count_open_positions()
print(f"{count} வர்த்தக நிலைகள் உள்ளன")
```

**தவறு 3: async method-க்கு await பயன்படுத்தாமல் விடுதல்**
```python
# தவறு: await பயன்படுத்த மறத்தல்
if sugar.has_open_position():  # await விடுபட்டுள்ளது.
    pass
```

**தீர்வு:** async methods-க்கு எப்போதும் await பயன்படுத்தவும்
```python
if await sugar.has_open_position():
    pass
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: விரைவான முன் சரிபார்ப்பு முறை**
```python
# வழக்கமான முறை: செயலுக்கு முன் சரிபார்த்தல்
if await sugar.has_open_position("EURUSD"):
    print("EURUSD-இல் ஏற்கெனவே ஒரு நிலை திறந்துள்ளது")
else:
    # புதிய position திறக்கலாம்
    await sugar.buy_market("EURUSD", volume=0.1)
```

**குறிப்பு 2: பல symbols-ஐச் சரிபார்த்தல்**
```python
# பல symbols-ஐத் திறம்படச் சரிபார்க்கவும்
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: நிலை திறந்துள்ளது")
    else:
        print(f"{symbol}: திறந்த நிலைகள் இல்லை")
```

**குறிப்பு 3: Assertion ஆகப் பயன்படுத்தவும்
```python
# Test-க்கு முன் positions இல்லை என உறுதிசெய்யவும்
assert not await sugar.has_open_position(), "Must start with no positions"

# Test logic-ஐ இயக்கவும்
ticket = await sugar.buy_market(volume=0.01)

# Position திறக்கப்பட்டதா எனச் சரிபார்க்கவும்
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 மேலும் படிக்க

- [count_open_positions](count_open_positions.md) - Position எண்ணிக்கையைப் பெறவும்
- [get_open_positions](get_open_positions.md) - எல்லா positions-ஐயும் பெறவும்
- [get_positions_by_symbol](get_positions_by_symbol.md) - Symbol-இன் positions-ஐப் பெறவும்
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - அனைத்தையும் மூடவும்
