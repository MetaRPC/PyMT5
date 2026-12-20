# விலை புதுப்பிப்புக்காகக் காத்திருத்தல் (`wait_for_price`)

> கொடுத்த காலக்கெடுவுக்குள் `get_price_info()` மூலம் விலையைப் பெற முயல்கிறது. புதிதாக ஒரு tick வரும் வரை தனியாகக் காத்திருப்பதில்லை.

**API தகவல்:**

* **முறை:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **திருப்பும் மதிப்பு:** காலக்கெடுவுக்குள் விலை கிடைத்தால் `PriceInfo` தரவு வகுப்பு
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | இல்லை | `None` | வர்த்தகக் குறியீடு. கொடுக்காவிட்டால் இயல்புநிலைக் குறியீடு பயன்படுத்தப்படும். |
| `timeout` | `float` | இல்லை | `5.0` | அதிகபட்ச காத்திருப்பு நேரம், விநாடிகளில் |

---

## திருப்பப்படும் மதிப்பு

| புலம் | வகை | விளக்கம் |
|-------|------|-------------|
| `symbol` | `str` | வர்த்தகக் குறியீட்டின் பெயர் |
| `bid` | `float` | தற்போதைய BID விலை (விற்பனை விலை) |
| `ask` | `float` | தற்போதைய ASK விலை (வாங்கும் விலை) |
| `spread` | `float` | தற்போதைய விலை இடைவெளி (`ask - bid`) |
| `time` | `datetime` | விலை பதிவான நேரம் |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- Timeout நேரத்திற்குள் விலையைப் பெற முயல்கிறது
- நேர வரம்புக்கு `asyncio.timeout` பயன்படுத்துகிறது
- நேரத்திற்குள் விலை கிடைக்காவிட்டால் `TimeoutError` எழுப்பும்
- வெற்றி பெற்றால் `PriceInfo`-ஐத் திருப்பும்

**முக்கிய அம்சங்கள்:**

- Symbol குறிப்பிடாமலும் default அமைக்காமலும் இருந்தால் `ValueError` எழுப்பும்
- விலை கிடைக்கும் முன் timeout முடிந்தால் `TimeoutError` எழுப்பும்
- இயல்புநிலைக் காலக்கெடு 5 விநாடிகள்
- உள்ளே `get_price_info()`-ஐ அழைக்கிறது

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, `get_price_info()` அழைப்பை `asyncio.timeout` context-க்குள் செய்கிறது
2. Timeout-க்குள் விலை கிடைத்தால் `PriceInfo`-ஐத் திருப்புகிறது
3. Timeout முடிந்தால் விளக்கத்துடன் `TimeoutError` எழுப்பும்
4. Timeout முடிவில்லாமல் காத்திருப்பதைத் தடுக்கிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- உள் அழைப்பு: `get_price_info`: `src/pymt5/mt5_sugar.py:530`

---

## எப்போது பயன்படுத்துவது?

**`wait_for_price()` எப்போது பயன்படுத்துவது:**

- தொடக்கத்தில் சந்தை இணைப்பை உறுதிசெய்ய வேண்டும்போது
- Symbol-க்கு live quotes கிடைக்கிறதா எனச் சரிபார்க்கும்போது
- நேர வரம்புக்குள் விலை பெற வேண்டும்போது
- நம்பகமான startup வரிசையை உருவாக்கும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- சந்தை திறந்திருப்பது தெரிந்தால் `get_price_info()` பயன்படுத்தவும்
- தொடர்ந்து விலை மாற்றங்களைப் பெற `MT5Service.stream_ticks()` அல்லது `MT5Account.on_symbol_tick()` பயன்படுத்துங்கள்.
- Timeout முக்கியமில்லை என்றால் `get_price_info()` பயன்படுத்தவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: இணைப்பைத் தொடக்கத்தில் சரிபார்த்தல்

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # செல்லுபடியான விலைக்காக அதிகபட்சம் 10 விநாடிகள் காத்திருக்கவும்
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"இணைப்பு சரிபார்க்கப்பட்டது! BID: {price.bid}")

    except TimeoutError as e:
        print(f"விலையைப் பெற முடியவில்லை: {e}")
        await sugar.disconnect()
        return

    # வர்த்தக விதிகளைச் செயல்படுத்துவதைத் தொடருங்கள்.
    await sugar.disconnect()
```

### எடுத்துக்காட்டு 2: பல symbols-ஐச் சரிபார்த்தல்

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: விலை கிடைத்தது (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: விலைத் தகவல் கிடைக்கவில்லை")

    await sugar.disconnect()
```

### எடுத்துக்காட்டு 3: இடைவெளியை இரட்டிப்பாக்கி மீண்டும் முயற்சித்தல்

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"முயற்சி {attempt + 1}-இல் வெற்றி")
            print(f"விற்பனை விலை (BID): {price.bid}, வாங்கும் விலை (ASK): {price.ask}")
            break

        except TimeoutError:
            print(f"முயற்சி {attempt + 1} தோல்வியடைந்தது; மீண்டும் முயல்கிறது...")
            timeout *= 2  # காத்திருப்பு நேரம் இரட்டிப்பாகும்

            if attempt == max_attempts - 1:
                print("எல்லா முயற்சிகளும் தோல்வியடைந்தன")

    await sugar.disconnect()
```

---

## பொதுவான தவறுகள்

**தவறு 1: மிகக் குறுகிய timeout**
```python
# தவறு: மெதுவான இணைப்புக்கு இந்தக் காலக்கெடு போதாது.
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # சரியான இணைப்பிலும் தோல்வியடையலாம்
    pass
```

**தீர்வு:** போதுமான timeout பயன்படுத்தவும் (5–10 விநாடிகள்)
```python
# பிணையமும் terminal-உம் பதிலளிக்கப் போதிய நேரம் கொடுங்கள்.
price = await sugar.wait_for_price(timeout=10.0)
```

**தவறு 2: சந்தை மூடியிருக்கும்போது பயன்படுத்துதல்**
```python
# சந்தை மூடியிருந்தால் காலக்கெடு முடிவடையலாம்.
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # வார இறுதி மற்றும் விடுமுறை நாட்களில் இது இயல்பானது
    pass
```

**தீர்வு:** முதலில் சந்தை நேரத்தைச் சரிபார்க்கவும் அல்லது timeout-ஐச் சரியாகக் கையாளவும்
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("சந்தை மூடியிருக்கலாம் அல்லது வர்த்தகக் குறியீடு கிடைக்காமல் இருக்கலாம்")
```

**தவறு 3: `TimeoutError`-ஐக் கையாளாமல் விடுதல்
```python
# தவறு: exception-ஐக் கையாளாவிட்டால் நிரல் நின்றுவிடும்.
price = await sugar.wait_for_price(timeout=3.0)  # Exception எழலாம்!
```

**தீர்வு:** எப்போதும் `try-except` பயன்படுத்தவும்
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # காலக்கெடு முடிந்தால் ஏற்படும் பிழையைக் கையாளுங்கள்.
    logger.error(f"Price timeout: {e}")
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: இணைத்த பிறகு connection-ஐச் சரிபார்த்தல்**
```python
await sugar.quick_connect("YourBroker-Demo")

# இணைப்பு முழுமையாகச் செயல்படுகிறதா என உறுதிசெய்யவும்
try:
    await sugar.wait_for_price(timeout=10.0)
    print("இணைப்பு தயார்")
except TimeoutError:
    print("இணைப்பு ஏற்பட்டது; சந்தைத் தரவு கிடைக்கவில்லை")
```

**குறிப்பு 2: சந்தை திறந்துள்ளதா என அறிதல்**
```python
# சந்தை கிடைக்கிறதா என விரைவாகச் சரிபார்த்தல்
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"சந்தை {'திறந்துள்ளது' if market_open else 'மூடியுள்ளது'}")
```

**குறிப்பு 3: Symbol தேர்வுடன் பயன்படுத்துதல்**
```python
# வர்த்தகக் குறியீட்டைத் தேர்ந்தெடுத்து விலை கிடைக்கிறதா என்று சரிபாருங்கள்.
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# தேர்வு வெற்றியடைந்ததை உறுதிசெய்ய விலைக்காகக் காத்திருக்கவும்
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} தேர்ந்தெடுக்கப்பட்டது; விலைத் தகவல் கிடைக்கிறது")
except TimeoutError:
    print(f"{symbol} தேர்வு தோல்வியடைந்தது அல்லது விலைத் தகவல் கிடைக்கவில்லை")
```

---

## 📚 மேலும் படிக்க

- [get_price_info](get_price_info.md) - Timeout இல்லாமல் விலையைப் பெறுதல்
- [get_bid](get_bid.md) - BID விலையை மட்டும் பெறுதல்
- [get_ask](get_ask.md) - ASK விலையை மட்டும் பெறுதல்
- [get_spread](get_spread.md) - Spread-ஐ மட்டும் பெறுதல்
