# MT5 சேவையகத்தின் பதிலைச் சோதித்தல் (`ping`)

> சிறிய கோரிக்கையை அனுப்பி, சேவையகம் பதிலளிக்கிறதா என்று சரிபார்க்கிறது.

**API தகவல்:**

* **முறை:** `sugar.ping(timeout: float = 5.0)`
* **திருப்பும் மதிப்பு:** கோரிக்கை வெற்றிகரமாக முடிந்தால் `True`, காலக்கெடு முடிந்தாலோ பிழை ஏற்பட்டாலோ `False`
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா? | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | இல்லை | `5.0` | பதிலுக்காகக் காத்திருக்கும் அதிகபட்ச நேரம் (விநாடிகளில்) |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `bool` | காலக்கெடுவுக்குள் கோரிக்கை வெற்றிகரமாக முடிந்தால் `True`. காலக்கெடு முடிந்தாலோ பிழை ஏற்பட்டாலோ `False`. |

---

## 🏛️ அடிப்படை விவரங்கள்

**செயல்பாடு:**

- MT5 சேவையகத்துக்குச் சிறிய கோரிக்கை ஒன்றை அனுப்புகிறது
- குறிப்பிட்ட காலக்கெடுவரை பதிலுக்காகக் காத்திருக்கிறது
- கோரிக்கை மூலம் சேவையகம் உண்மையில் பதிலளிக்கிறதா என்று சோதிக்கிறது. சேனலின் நிலையை மட்டும் அறிய `is_connected()` பயன்படுத்துங்கள்.
- timeout அல்லது error ஏற்பட்டால் `False` திருப்புகிறது

**முக்கிய அம்சங்கள்:**

- Ping சோதனைக்கு `get_symbols_total()`-ஐப் பயன்படுத்துகிறது
- இயல்புநிலைக் காலக்கெடு 5 விநாடிகள்
- `TimeoutError` உட்பட எல்லா exceptions-ஐயும் கையாள்கிறது
- எந்த நிலையையும் மாற்றுவதில்லை

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.ping()
    ↓ asyncio.timeout-க்குள் இயக்குகிறது
MT5Service.get_symbols_total(selected_only=True)
    ↓ அழைக்கிறது
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, `asyncio.timeout` மூலம் கோரிக்கைக்குக் காலக்கெடு அமைக்கிறது
2. `selected_only=True` உடன் `Service.get_symbols_total()`-ஐ அழைக்கிறது
3. Service, `Account.symbols_total()` செயல்முறையை அழைக்கிறது
4. Account, terminal-க்கு gRPC கோரிக்கையை அனுப்புகிறது
5. timeout-க்குள் response வந்தால் `True` திருப்புகிறது
6. timeout அல்லது exception ஏற்பட்டால் `False` திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:766`

---

## எப்போது பயன்படுத்துவது?

**`ping()` பயன்படுத்த வேண்டிய சூழல்கள்:**

- server உண்மையில் பதிலளிக்கிறதா எனச் சோதிக்க
- timeout-க்குப் பிறகு இணைப்பைச் சரிபார்க்க
- கண்காணிப்பு அமைப்புகளில் செயல்நிலையைச் சரிபார்க்க
- முக்கியமான செயல்பாடுகளுக்கு முன்

**பின்வரும் தேவைகளுக்கு இதைப் பயன்படுத்த வேண்டாம்:**

- channel நிலை மட்டும் தேவைப்பட்டால் `is_connected()` பயன்படுத்தவும்
- வழக்கமான செயல்பாடுகளுக்கு முன் ஒவ்வொரு முறையும் ping தேவையில்லை
- அடிக்கடி சோதிப்பது கூடுதல் சுமையை ஏற்படுத்தும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை server ping

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # சேவையகத்துக்கு ஒரு சோதனைக் கோரிக்கையை அனுப்புதல்
    responsive = await sugar.ping()

    if responsive:
        print("சேவையகம் பதிலளிக்கிறது")
    else:
        print("சேவையகம் பதிலளிக்கவில்லை")

# வெளியீடு:
# சேவையகம் பதிலளிக்கிறது
```

### எடுத்துக்காட்டு 2: தனிப்பயன் timeout உடன் ping

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 2 விநாடி timeout உடன் விரைவான ping
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("சேவையகம் 2 விநாடிகளுக்குள் பதிலளித்தது")
    else:
        print("சேவையகம் மெதுவாகப் பதிலளிக்கிறது அல்லது பதில் கிடைக்கவில்லை")
```

### எடுத்துக்காட்டு 3: இணைப்பு நிலைக் கண்காணிப்பு

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # சேனலின் நிலையையும் சேவையகத்தின் பதிலையும் சரிபார்த்தல்
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("இணைப்பு செயல்படுகிறது")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"இணைப்புச் சோதனை தோல்வி ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("மீண்டும் இணைக்கிறது...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## பொதுவான தவறுகள்

**தவறு 1: ஒவ்வொரு செயல்பாட்டிற்கும் ping செய்தல்**
```python
# தவறு: ஒவ்வொரு செயல்பாட்டிற்கும் முன் ping செய்தல்
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # தேவையற்ற கூடுதல் சுமை!
```

**தீர்வு:** அவ்வப்போது ping செய்யவும். ஒவ்வொரு செயல்பாட்டிற்கும் முன் அதைச் செய்யத் தேவையில்லை.
```python
# தொடக்கத்தில் ஒருமுறை ping செய்தல்
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# அதன் பிறகு மீண்டும் ping செய்யாமல் செயல்பாடுகளை மேற்கொள்ளுதல்
for _ in range(100):
    balance = await sugar.get_balance()
```

**தவறு 2: மிகக் குறுகிய timeout**
```python
# தவறு: பதிலுக்காக 0.1 விநாடி மட்டுமே காத்திருப்பது போதாது.
responsive = await sugar.ping(timeout=0.1)
# நல்ல இணைப்பு இருந்தாலும் தோல்வியடையலாம்
```

**தீர்வு:** பொருத்தமான timeout (2–5 விநாடிகள்) பயன்படுத்தவும்
```python
# Network round-trip-க்குப் போதிய நேரம் கொடுக்கவும்
responsive = await sugar.ping(timeout=3.0)
```

**தவறு 3: `False` முடிவைக் கையாளாமல் விடுதல்**
```python
# Ping தோல்வியடைந்தால் எந்தச் செயலும் இல்லை
if not await sugar.ping():
    pass  # அடுத்து என்ன செய்வது?
```

**தீர்வு:** `False` கிடைத்தால் மீண்டும் சோதிப்பதா அல்லது இணைப்பை மீட்டெடுப்பதா என்பதை நிரலில் கையாளுங்கள்.
```python
if not await sugar.ping():
    print("Ping தோல்வி; மீண்டும் இணைக்க முயற்சிக்கிறது")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"மீண்டும் இணைப்பது தோல்வியடைந்தது: {e}")
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: முழுச் சரிபார்ப்புக்கு `is_connected` உடன் பயன்படுத்துதல்**

```python
# முழுமையான இணைப்புச் சரிபார்ப்பு
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # விரைவான channel சரிபார்ப்பு
    server_ok = await sugar.ping()     # Server பதிலளிக்கிறதா எனச் சோதித்தல்

    return channel_ok and server_ok

# முக்கியமான செயல்பாடுகளுக்கு முன் பயன்படுத்தவும்
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**குறிப்பு 2: படிப்படியாக timeout-ஐ அதிகரித்தல்**
```python
# முதலில் குறுகிய timeout, பிறகு நீண்ட timeout
async def smart_ping(sugar):
    # விரைவான முயற்சி (1 விநாடி)
    if await sugar.ping(timeout=1.0):
        return True

    # நீண்ட முயற்சி (5 விநாடிகள்)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**குறிப்பு 3: Ping தாமதத்தைப் பதிவு செய்தல்**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # milliseconds

    if responsive:
        print(f"பதில் கிடைத்த நேரம்: {latency:.1f} மில்லிவிநாடி")
    else:
        print("சோதனைக் கோரிக்கைக்கான நேரம் முடிந்தது")

    return responsive
```

---

## 📚 மேலும் படிக்க

- [is_connected](is_connected.md) - channel நிலையைச் சரிபார்த்தல்
- [quick_connect](quick_connect.md) - MT5 cluster-உடன் இணைத்தல்
