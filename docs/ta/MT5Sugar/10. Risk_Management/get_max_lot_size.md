# அதிகபட்ச lot அளவைப் பெறுதல் (`get_max_lot_size`)

> ஒரு வர்த்தகக் குறியீட்டுக்கு அனுமதிக்கப்பட்ட அதிகபட்ச lot அளவை வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_max_lot_size(symbol)`
* **திருப்பும் மதிப்பு:** அதிகபட்ச volume, lots-இல் (float)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_max_lot_size(self, symbol: str) -> float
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
| `float` | அதிகபட்ச volume, lots-இல் (பெரும்பாலான forex pairs-க்கு 100.0) |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- Broker அனுமதிக்கும் அதிகபட்ச lot அளவைப் பெறுகிறது
- Symbol-க்கு உரிய வரம்பு
- Volume சரிபார்ப்பிற்கு அவசியம்
- Symbol trading parameters-இன் ஒரு பகுதி

**முக்கிய அம்சங்கள்:**

- Broker நிர்ணயித்த அதிகபட்ச அளவைத் திருப்புகிறது
- முக்கிய forex pairs-க்கு பொதுவாக 100.0 lots
- Symbol வகைக்கு ஏற்ப மாறலாம்
- இந்த வரம்பை மீறினால் order நிராகரிக்கப்படும்
- SymbolInfo.volume_max போன்றதே

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_max_lot_size()
    ↓ அழைக்கிறது
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ அழைக்கிறது
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**அழைப்பு வரிசை:**

1. Sugar, SYMBOL_VOLUME_MAX property உடன் `Service.get_symbol_double()` அழைக்கிறது
2. Service, `Account.symbol_info_double()`-க்கு அனுப்புகிறது
3. Account, பண்பைத் தேர்ந்தெடுக்கும் enum மதிப்புடன் gRPC கோரிக்கையை அனுப்புகிறது.
4. Terminal, symbol-இன் அதிகபட்ச volume-ஐப் பெறுகிறது
5. அதிகபட்ச lots-ஐ float மதிப்பாகத் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## எப்போது பயன்படுத்துவது?

**`get_max_lot_size()` எப்போது பயன்படுத்துவது:**

- பெரிய position அளவுகளைச் சரிபார்க்கும்போது
- Position அளவைச் சரிபார்க்கும் முறைகளை உருவாக்கும்போது
- Trading வரம்புகளைச் சரிபார்க்கும்போது
- கணக்கிட்ட volumes-ஐ வரம்புகளுக்குள் அமைக்கும்போது
- இடர் மேலாண்மை systems உருவாக்கும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- SymbolInfo ஏற்கெனவே இருந்தால் info.volume_max பயன்படுத்தவும்
- சிறிய positions மட்டுமே trade செய்தால் (வரம்பை எட்ட வாய்ப்பு குறைவு)
- அதிகபட்ச அளவு ஏற்கெனவே நேரடியாக அமைக்கப்பட்டுத் தெரிந்திருந்தால்
- Volumes-ஐச் சரிபார்க்காதபோது

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அதிகபட்ச lot அளவைச் சரிபார்த்தல்

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("அதிகபட்ச lot அளவுகள்:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# வெளியீடு:
# அதிகபட்ச lot அளவுகள்:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### எடுத்துக்காட்டு 2: Trading-க்கு முன் volume சரிபார்த்தல்

```python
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
    desired_volume = 150.0  # மிக அதிகம்

    # அதிகபட்ச அளவைப் பெறவும்
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"பிழை: {desired_volume} lots அதிகபட்ச அளவை மீறுகிறது: {max_volume}")
        print(f"அதிகபட்ச அளவிற்கு குறைக்கப்படுகிறது: {max_volume}")
        desired_volume = max_volume

    # இப்போது trade செய்யலாம்
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"ஆர்டர் இடப்பட்டது: {ticket} ({desired_volume} lots)")

# வெளியீடு:
# பிழை: 150.0 lot, உச்சவரம்பான 100.0 lot-ஐ மீறுகிறது.
# அதிகபட்ச அளவுக்குக் குறைக்கப்படுகிறது: 100.0
# ஆர்டர் இடப்பட்டது: 123456789 (100.0 lots)
```

### எடுத்துக்காட்டு 3: கணக்கிட்ட volume-ஐ வரம்புக்குள் அமைத்தல்

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Risk அடிப்படையில் position அளவைக் கணக்கிடவும்
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # High risk
        sl_pips=10  # Tight SL
    )

    print(f"கணக்கிட்ட வர்த்தக அளவு: {calculated_volume} lots")

    # வரம்புகளைப் பெறவும்
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # வரம்புக்குள் அமைக்கவும்
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"வரம்புக்குள் மாற்றிய வர்த்தக அளவு: {final_volume} lots")

    # பொருத்தமான volume உடன் trade செய்யவும்
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"ஆர்டர் இடப்பட்டது: {ticket}")

# வெளியீடு:
# கணக்கிட்ட வர்த்தக அளவு: 200.0 lots
# வரம்புக்குள் மாற்றிய அளவு: 100.0 lots
# ஆர்டர் இடப்பட்டது: 123456789
```

---

## பொதுவான தவறுகள்

**தவறு 1: எல்லா symbols-க்கும் ஒரே அதிகபட்சம் எனக் கருதுதல்**
```python
# தவறு: அதிகபட்ச அளவு symbol-க்கு ஏற்ப மாறும்
max_forex = 100.0  # Forex-க்காக நிலையான மதிப்பாக அமைக்கப்பட்டுள்ளது

# Crypto-க்கு வேறு அதிகபட்ச அளவு இருக்கலாம்
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # May fail
```

**தீர்வு:** ஒவ்வொரு symbol-க்கும் மதிப்பைப் பெறவும்
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**தவறு 2: குறைந்தபட்சத்தையும் சரிபார்க்காமல் விடுதல்**
```python
# அதிகபட்சத்தை மட்டும் சரிபார்த்தல்
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# ஆனால் குறைந்தபட்சம் 0.01 ஆக இருக்கலாம்
await sugar.buy_market("EURUSD", volume=volume)  # Fails
```

**தீர்வு:** Min, max இரண்டையும் சரிபார்க்கவும்
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**தவறு 3: சிறிய rounding error காரணமாக வரம்பை மீறுதல்**
```python
# Floating point காரணமாகக் கணக்கீடு சற்றே வரம்பை மீறலாம்
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# நேரடி ஒப்பீடு தோல்வியடையும்
if calculated > max_vol:
    # தேவையின்றி கீழ்நோக்கி round செய்கிறது
```

**தீர்வு:** முதலில் volume step-க்கு ஏற்ப round செய்யவும்
```python
info = await sugar.get_symbol_info("EURUSD")

# அளவின் படிநிலைக்கு ஏற்ப வட்டமிடுங்கள்.
volume = round(calculated / info.volume_step) * info.volume_step

# பின்னர் வரம்புக்குள் அமைக்கவும்
volume = min(volume, info.volume_max)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: Volume சரிபார்க்க உதவும் முறை**
```python
async def validate_volume(sugar, symbol, volume):
    """Volume-ஐச் சரிபார்த்து வரம்புகளுக்கு ஏற்ப மாற்றுகிறது."""
    info = await sugar.get_symbol_info(symbol)

    # அளவின் படிநிலைக்கு ஏற்ப வட்டமிடுங்கள்.
    volume = round(volume / info.volume_step) * info.volume_step

    # வரம்புக்குள் அமைக்கவும்
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# பயன்பாடு
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"மாற்றிய அளவு: {desired} இலிருந்து {safe_volume} ஆக")
```

**குறிப்பு 2: Volume வரம்புகள் அனைத்தையும் பெறவும்**
```python
async def get_volume_constraints(sugar, symbol):
    """Volume தொடர்பான எல்லா வரம்புகளையும் பெறுகிறது."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# பயன்பாடு
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"வர்த்தக அளவு வரம்பு: {constraints['range']}")
print(f"அளவுப் படிநிலை: {constraints['step']}")
print(f"சாத்தியமான மதிப்புகள்: {constraints['step_count']}")

# வெளியீடு:
# வர்த்தக அளவு வரம்பு: 0.01 - 100.0
# அளவுப் படிநிலை: 0.01
# சாத்தியமான அளவுகள்: 9991
```

**குறிப்பு 3: பொருத்தமான volume கணக்கீடு
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """எல்லா வரம்புகளையும் கருத்தில் கொண்டு volume-ஐக் கணக்கிடுகிறது."""
    info = await sugar.get_symbol_info(symbol)

    # அளவின் படிநிலைக்கு ஏற்ப வட்டமிடுங்கள்.
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # வரம்புக்குள் அமைக்கவும்
    if volume < info.volume_min:
        print(f"வர்த்தக அளவு {desired_volume} குறைந்தபட்சத்திற்குக் கீழே {info.volume_min}, குறைந்தபட்சம் பயன்படுத்தப்படுகிறது")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"வர்த்தக அளவு {desired_volume} அதிகபட்சத்திற்கு மேலே {info.volume_max}, அதிகபட்சம் பயன்படுத்தப்படுகிறது")
        volume = info.volume_max

    # இறுதிச் சரிபார்ப்பு
    if volume != desired_volume:
        print(f"மாற்றிய வர்த்தக அளவு: {desired_volume} → {volume}")

    return volume

# பயன்பாடு
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# வெளியீடு: 150.0 அளவு உச்சவரம்பான 100.0-ஐ மீறுகிறது. 100.0 பயன்படுத்தப்படுகிறது.
# வெளியீடு: மாற்றிய வர்த்தக அளவு: 150.0 → 100.0
```

---

## 📚 மேலும் படிக்க

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - முழு symbol தகவலைப் பெறவும் (volume_max உட்பட)
- [calculate_position_size](calculate_position_size.md) - Risk அடிப்படையில் position அளவைக் கணக்கிடவும்
- [can_open_position](can_open_position.md) - Position திறக்க முடியுமா எனச் சரிபார்க்கவும்
