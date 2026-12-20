# Symbol தகவலைப் பெறுதல் (`get_symbol_info`)

> கொடுத்த வர்த்தகக் குறியீட்டின் விலை, துல்லியம், வர்த்தக அளவு வரம்புகள், ஒப்பந்த அளவு உள்ளிட்ட 10 புலங்களை வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_symbol_info(symbol)`
* **திருப்பும் மதிப்பு:** வர்த்தக அளவுருக்களைக் கொண்ட `SymbolInfo` பொருள்
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ஆம் | - | வர்த்தகக் குறியீடு (எ.கா., `EURUSD`) |

---

## திருப்பப்படும் மதிப்பு

பின்வரும் fields கொண்ட `SymbolInfo` dataclass:

| புலம் | வகை | விளக்கம் |
|-------|------|-------------|
| `name` | `str` | வர்த்தகக் குறியீட்டின் பெயர் |
| `bid` | `float` | தற்போதைய BID விலை |
| `ask` | `float` | தற்போதைய ASK விலை |
| `spread` | `int` | தற்போதைய விலை இடைவெளி (point அலகில்) |
| `digits` | `int` | விலையின் தசம இலக்கங்களின் எண்ணிக்கை |
| `point` | `float` | குறைந்தபட்ச விலை மாற்றம் (EURUSD-க்கு 0.00001) |
| `volume_min` | `float` | குறைந்தபட்ச வர்த்தக அளவு (lot அலகில்) |
| `volume_max` | `float` | அதிகபட்ச வர்த்தக அளவு (lot அலகில்) |
| `volume_step` | `float` | அளவை மாற்றக்கூடிய படிநிலை (எ.கா., 0.01 lot) |
| `contract_size` | `float` | ஒரு lot-க்கான ஒப்பந்த அளவு (எ.கா., வழக்கமான forex ஒப்பந்தத்துக்கு 100,000 அலகுகள்) |

**எழுப்பக்கூடிய exceptions:**

- `ValueError` (symbol கிடைக்காவிட்டால்)

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- முழு symbol parameters-ஐ ஒரே call-இல் பெறுகிறது
- கட்டமைக்கப்பட்ட SymbolInfo object-ஐத் திருப்புகிறது
- பல தனித்தனி அழைப்புகளைவிட அதிக செயல்திறன் கொண்டது
- தற்போதைய விலைகளும் trading வரம்புகளும் இதில் அடங்கும்

**முக்கிய அம்சங்கள்:**

- Symbol இல்லையெனில் ValueError எழுப்பும்
- தற்போதைய விலைகளைத் திருப்புகிறது (bid/ask)
- சரிபார்ப்புக்கான volume வரம்புகளையும் சேர்க்கிறது
- Margin/pip கணக்கீடுகளுக்கான contract size

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_symbol_info()
    ↓ அழைக்கிறது
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ அழைக்கிறது
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**அழைப்பு வரிசை:**

1. Sugar, symbol filter உடன் `Service.get_symbol_params_many()` அழைக்கிறது
2. Service, `Account.symbol_params_many()`-க்கு அனுப்புகிறது
3. Account, terminal-க்கு gRPC request அனுப்புகிறது
4. Sugar, SymbolParams-இலிருந்து 10 முக்கிய fields-ஐ எடுக்கிறது
5. SymbolInfo dataclass-ஐத் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## எப்போது பயன்படுத்துவது?

**`get_symbol_info()` எப்போது பயன்படுத்துவது:**

- பல symbol parameters தேவைப்படும்போது
- Trading-க்கு முன் volume-ஐச் சரிபார்க்கும்போது
- Pip மதிப்புகளைக் கணக்கிடும்போது
- சரியான digits உடன் விலையை வடிவமைக்கும்போது
- Trading வரம்புகளைச் சரிபார்க்கும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- தற்போதைய விலை மட்டும் தேவைப்பட்டால் `get_bid()` / `get_ask()` பயன்படுத்தவும்
- ஒரு parameter மட்டும் தேவைப்பட்டால் அதற்கான method-ஐப் பயன்படுத்தவும்
- எல்லா symbols-க்கும் `get_all_symbols()` பயன்படுத்தவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை symbol தகவல்

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD தகவலைப் பெறவும்
    info = await sugar.get_symbol_info("EURUSD")

    print(f"வர்த்தகக் குறியீடு: {info.name}")
    print(f"விற்பனை விலை (BID): {info.bid:.{info.digits}f}")
    print(f"வாங்கும் விலை (ASK): {info.ask:.{info.digits}f}")
    print(f"விலை இடைவெளி: {info.spread} points")
    print(f"தசம இலக்கங்கள்: {info.digits}")
    print(f"ஒரு point-இன் மதிப்பு: {info.point}")
    print(f"வர்த்தக அளவு வரம்புகள்: {info.volume_min} - {info.volume_max}")
    print(f"அளவின் படிநிலை: {info.volume_step}")
    print(f"ஒப்பந்த அளவு: {info.contract_size}")

# வெளியீடு:
# வர்த்தகக் குறியீடு: EURUSD
# விற்பனை விலை (BID): 1.08432
# வாங்கும் விலை (ASK): 1.08445
# விலை இடைவெளி: 13 points
# தசம இலக்கங்கள்: 5
# ஒரு point-இன் மதிப்பு: 0.00001
# வர்த்தக அளவு வரம்புகள்: 0.01 - 100.0
# அளவின் படிநிலை: 0.01
# ஒப்பந்த அளவு: 100000.0
```

### எடுத்துக்காட்டு 2: Volume சரிபார்ப்பு

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Symbol தகவலைப் பெறவும்
    info = await sugar.get_symbol_info(symbol)

    # Volume-ஐச் சரிபார்க்கவும்
    if desired_volume < info.volume_min:
        print(f"வர்த்தக அளவு மிகக் குறைவு (குறைந்தபட்சம்: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"வர்த்தக அளவு மிக அதிகம் (அதிகபட்சம்: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # அருகிலுள்ள step-க்கு round செய்யவும்
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"வர்த்தக அளவு மாற்றப்பட்டது: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # இப்போது trade செய்யலாம்
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### எடுத்துக்காட்டு 3: Pip மதிப்பைக் கணக்கிடுதல்

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # 1 lot-க்கான pip மதிப்பைக் கணக்கிடவும்
    # Forex-க்கு: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} Pip மதிப்பு (1 lot):")
    print(f"  ஒரு point-இன் மதிப்பு: {info.point}")
    print(f"  ஒப்பந்த அளவு: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # 0.1 lot-க்கு
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} ஒரு pip-க்கு")

# வெளியீடு:
# EURUSD pip மதிப்பு (1 lot):
#   ஒரு point-இன் மதிப்பு: 1e-05
#   ஒப்பந்த அளவு: 100000.0
#   1 pip = $10.00
#   0.1 lot: ஒரு pip-க்கு $1.00
```

---

## பொதுவான தவறுகள்

**தவறு 1: ValueError-ஐக் கையாளாமல் விடுதல்**
```python
# தவறு: Symbol இல்லை
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # FAKEUSD என்ற வர்த்தகக் குறியீடு கிடைக்கவில்லை.
```

**தீர்வு:** try-except பயன்படுத்தவும் அல்லது முதலில் சரிபார்க்கவும்
```python
# முதலில் உள்ளதா எனச் சரிபார்க்கவும்
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**தவறு 2: பழைய விலைகளைப் பயன்படுத்துதல்**
```python
# SymbolInfo-இல் உள்ள விலைகள் ஒரு நேரத்தின் snapshot
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid, info.ask இப்போது 60 விநாடிகள் பழையவை!
```

**தீர்வு:** தகவலைப் புதுப்பிக்கவும் அல்லது get_bid()/get_ask() பயன்படுத்தவும்
```python
# தற்போதைய விலைக்கு அதற்கான methods பயன்படுத்தவும்
current_bid = await sugar.get_bid("EURUSD")

# அல்லது symbol தகவலைப் புதுப்பிக்கவும்
info = await sugar.get_symbol_info("EURUSD")
```

**தவறு 3: Point மற்றும் pip-ஐக் குழப்புதல்**
```python
# Point மற்றும் Pip ஒன்றல்ல
info = await sugar.get_symbol_info("EURUSD")

# Point = குறைந்தபட்ச விலை மாற்றம் (0.00001)
# Pip = 10 points (0.0001)

# Points-இலிருந்து pips கணக்கிடவும்
spread_pips = info.spread / 10  # Points-ஐ pips-ஆக மாற்றவும்
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: விலைகளைச் சரியாக வடிவமைக்கவும்**
```python
info = await sugar.get_symbol_info("EURUSD")

# வடிவமைப்பிற்கு digits பயன்படுத்தவும்
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"விலை: {formatted}")  # 1.08432 (5 decimals)
```

**குறிப்பு 2: Volume-ஐச் சரிபார்த்து மாற்றவும்**
```python
def adjust_volume(desired, info):
    """Symbol வரம்புகளுக்கு ஏற்ப volume-ஐ மாற்றுகிறது."""
    # Min/max வரம்பிற்குள் அமைக்கவும்
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Step-க்கு ஏற்ப round செய்யவும்
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**குறிப்பு 3: Symbol தகவலைச் சேமிக்கவும்**
```python
# அடிக்கடி பயன்படுத்தும் symbols-ஐச் சேமிக்கவும்
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Cache மூலம் symbol தகவலைப் பெறுகிறது."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# சேமித்த தகவலைப் பயன்படுத்தவும்
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 மேலும் படிக்க

- [get_all_symbols](get_all_symbols.md) - கிடைக்கும் எல்லா symbols-ஐயும் பட்டியலிடவும்
- [is_symbol_available](is_symbol_available.md) - Symbol உள்ளதா எனச் சரிபார்க்கவும்
- [get_symbol_digits](get_symbol_digits.md) - தசமப் புள்ளிக்குப் பின் உள்ள இலக்கங்களின் எண்ணிக்கையை மட்டும் பெறவும்
- [get_min_stop_level](get_min_stop_level.md) - குறைந்தபட்ச SL/TP தூரத்தைப் பெறவும்
