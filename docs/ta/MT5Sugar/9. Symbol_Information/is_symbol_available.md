# Symbol கிடைக்கிறதா எனச் சரிபார்த்தல் (`is_symbol_available`)

> தரகரின் சேவையகத்தில் கொடுத்த வர்த்தகக் குறியீடு உள்ளதா என்று சரிபார்க்கிறது. அந்தக் குறியீட்டில் தற்போது வர்த்தகம் செய்ய முடியுமா என்பதை இது உறுதிப்படுத்தாது.

**API தகவல்:**

* **முறை:** `sugar.is_symbol_available(symbol)`
* **திருப்பும் மதிப்பு:** வர்த்தகக் குறியீடு உள்ளதா என்பதைக் குறிக்கும் `bool` மதிப்பு
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ஆம் | - | சரிபார்க்க வேண்டிய வர்த்தகக் குறியீடு (எ.கா., `EURUSD`) |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `bool` | குறியீடு இருந்தால் `True`; இல்லையெனில் `False`. |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- Broker-இல் symbol உள்ளதா எனச் சரிபார்க்கிறது
- Symbol தற்போது கிடைக்கிறதா என உறுதிசெய்கிறது
- Trading-க்கு முன் விரைவான சரிபார்ப்பு
- Boolean (True/False) திருப்புகிறது

**முக்கிய அம்சங்கள்:**

- Symbol இல்லையெனில் False திருப்பும்
- Symbol முடக்கப்பட்டிருந்தால் False திருப்பும்
- Symbol பெயரில் பெரிய, சிறிய எழுத்து வேறுபாடு கவனிக்கப்படும்
- விரைவான தனி query; batch அல்ல
- Symbol உள்ளதா என்பதை மட்டும் பார்க்கும்; trade செய்ய முடியுமா எனச் சரிபார்க்காது

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.is_symbol_available()
    ↓ அழைக்கிறது
MT5Service.symbol_exist(symbol)
    ↓ அழைக்கிறது
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returns (exists: bool, _)
```

**அழைப்பு வரிசை:**

1. Sugar, symbol பெயருடன் `Service.symbol_exist()` அழைக்கிறது
2. Service, `Account.symbol_exist()`-க்கு அனுப்புகிறது
3. Account, terminal-க்கு gRPC request அனுப்புகிறது
4. Symbol உள்ளதா என terminal சரிபார்க்கிறது
5. Tuple (exists: bool, unknown) திருப்புகிறது
6. Sugar, exists boolean மதிப்பை எடுத்து திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## எப்போது பயன்படுத்துவது?

**`is_symbol_available()` எப்போது பயன்படுத்துவது:**

- Trading-க்கு முன் user input-ஐச் சரிபார்க்கும்போது
- தகவல் பெறும் முன் symbol உள்ளதா எனப் பார்க்கும்போது
- Trading loops-இல் error தடுப்புக்கு
- Configuration-இல் symbol validation-க்கு
- பாதுகாப்பான trading பயன்பாடுகளை உருவாக்குதல்

**எப்போது பயன்படுத்த வேண்டாம்?**

- Symbol இருப்பது ஏற்கெனவே தெரிந்தால் சரிபார்ப்பைத் தவிர்க்கலாம்
- முழு symbol தகவலுக்கு `get_symbol_info()` பயன்படுத்தவும்
- எல்லா symbols-ஐயும் பட்டியலிட `get_all_symbols()` பயன்படுத்தவும்
- Symbol நேரடியாக அமைக்கப்பட்டு செல்லுபடியானது எனத் தெரிந்திருந்தால்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: Trading-க்கு முன் symbol-ஐச் சரிபார்த்தல்

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Symbol உள்ளதா எனச் சரிபார்க்கவும்
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} கிடைக்கிறது")

        # Trade செய்யலாம்
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"ஆர்டர் இடப்பட்டது: {ticket}")
    else:
        print(f"{symbol} இந்த broker-இல் கிடைக்கவில்லை")

# வெளியீடு:
# EURUSD கிடைக்கிறது
# ஆர்டர் இடப்பட்டது: 123456789
```

### எடுத்துக்காட்டு 2: User input-ஐச் சரிபார்த்தல்

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # User symbol வழங்குகிறார்
    user_symbol = input("Enter symbol: ").upper()

    # சரிபார்க்கவும்
    if not await sugar.is_symbol_available(user_symbol):
        print(f"பிழை: '{user_symbol}' கிடைக்கவில்லை")
        print("வர்த்தகக் குறியீட்டின் பெயரைச் சரிபார்த்து மீண்டும் முயலுங்கள்")
        return

    # செல்லுபடியான symbol உடன் தொடரவும்
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# உரையாடல் எடுத்துக்காட்டு:
# வர்த்தகக் குறியீட்டை உள்ளிடுங்கள்: FAKEUSD
# பிழை: 'FAKEUSD' கிடைக்கவில்லை
# குறியீட்டின் பெயரைச் சரிபார்த்து மீண்டும் முயலுங்கள்
```

### எடுத்துக்காட்டு 3: Symbol பட்டியலைச் சரிபார்த்தல்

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

    # User-இன் watchlist
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # எல்லா symbols-ஐயும் சரிபார்க்கவும்
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"கிடைக்கும் குறியீடுகள் ({len(valid_symbols)}): {valid_symbols}")
    print(f"கிடைக்காத குறியீடுகள் ({len(invalid_symbols)}): {invalid_symbols}")

# வெளியீடு:
# கிடைக்கும் குறியீடுகள் (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# கிடைக்காத குறியீடுகள் (1): ['FAKEUSD']
```

---

## பொதுவான தவறுகள்

**தவறு 1: பெரிய, சிறிய எழுத்து வேறுபாடு**
```python
# தவறு: Symbol-இல் பெரிய, சிறிய எழுத்து வேறுபாடு முக்கியம்
exists = await sugar.is_symbol_available("eurusd")
# Broker "EURUSD" பயன்படுத்தினால் False திருப்பும்
```

**தீர்வு:** எப்போதும் பெரிய எழுத்துகளைப் பயன்படுத்தவும்
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**தவறு 2: கிடைப்பதால் trade செய்யலாம் எனக் கருதுதல்**
```python
# Symbol இருந்தாலும் இப்போது trade செய்ய முடியாமல் இருக்கலாம்
if await sugar.is_symbol_available("EURUSD"):
    # Symbol இருந்தாலும் இந்நிலைகள் இருக்கலாம்:
    # - சந்தை மூடப்பட்டுள்ளது
    # - Trading முடக்கப்பட்டுள்ளது
    # - போதிய margin இல்லை
    await sugar.buy_market("EURUSD", volume=0.1)  # இருந்தாலும் தோல்வியடையலாம்
```

**தீர்வு:** Trade errors-ஐத் தனியாகக் கையாளவும்
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"வர்த்தகக் கோரிக்கை தோல்வியடைந்தது: {e}")
```

**தவறு 3: ஒவ்வொரு செயலுக்கும் முன் சரிபார்த்தல்**
```python
# தேவையற்ற மறுசரிபார்ப்புகள்
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # குறியீட்டைச் செயல்முறையே சரிபார்க்கும்.

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # இந்த அழைப்பும் குறியீட்டைச் சரிபார்க்கும்.
```

**தீர்வு:** ஒருமுறை சரிபார்த்த பின் தொடரவும்
```python
# ஒருமுறை சரிபார்த்தல்
if await sugar.is_symbol_available("EURUSD"):
    # அடுத்தடுத்த calls செயல்படும்
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: மாற்று symbol உடன் சரிபார்க்கவும்**
```python
async def get_symbol_with_fallback(primary, fallback):
    """முதன்மை symbol கிடைக்காவிட்டால் மாற்று symbol-ஐ முயல்கிறது."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} கிடைக்கவில்லை; பயன்படுத்துவது: {fallback}")
        return fallback
    else:
        raise ValueError(f"Neither {primary} nor {fallback} available")

# பயன்பாடு
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**குறிப்பு 2: பல symbols-ஐச் சரிபார்க்க உதவும் முறை**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """பல symbols-ஐத் திறம்படச் சரிபார்க்கிறது."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# பயன்பாடு
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"செல்லுபடியானவை: {valid}")
print(f"செல்லாதவை: {invalid}")
```

**குறிப்பு 3: Symbol தகவலைப் பாதுகாப்பாகப் பெறுதல்**
```python
async def get_symbol_info_safe(symbol: str):
    """Symbol உள்ளதா எனச் சரிபார்த்த பின் அதன் தகவலைப் பெறுகிறது."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# பயன்பாடு
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"பெற்ற தகவல்: {info.name}")
except ValueError as e:
    print(f"பிழை: {e}")
```

---

## 📚 மேலும் படிக்க

- [get_symbol_info](get_symbol_info.md) - முழு symbol தகவலைப் பெறவும்
- [get_all_symbols](get_all_symbols.md) - கிடைக்கும் எல்லா symbols-ஐயும் பட்டியலிடவும்
- [get_symbol_digits](get_symbol_digits.md) - தசமப் புள்ளிக்குப் பின் உள்ள இலக்கங்களின் எண்ணிக்கையைப் பெறவும்
