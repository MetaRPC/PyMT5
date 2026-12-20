# Position அளவைக் கணக்கிடுதல் (`calculate_position_size`)

> ஏற்கக்கூடிய இழப்பு சதவீதத்தையும் Stop Loss தொலைவையும் வைத்து வர்த்தக அளவைக் கணக்கிடுகிறது. கணக்கிட்ட அளவு தரகரின் குறைந்தபட்சத்தைவிடக் குறைவாக இருந்தால், செயல்முறை அதை அந்தக் குறைந்தபட்சத்துக்கு உயர்த்தும். அப்போது மதிப்பிட்ட இழப்பு நீங்கள் கொடுத்த வரம்பை மீறலாம்.

**API தகவல்:**

* **முறை:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **திருப்பும் மதிப்பு:** position அளவு, lots-இல் (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ஆம் | - | வர்த்தகக் குறியீடு (எ.கா., `EURUSD`) |
| `risk_percent` | `float` | ஆம் | - | இழப்புக்காக ஒதுக்கும் கணக்கு இருப்பின் சதவீதம் (எ.கா., 2% என்றால் 2.0) |
| `sl_pips` | `float` | ஆம் | - | Stop Loss தொலைவு (pip அலகில்) |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `float` | Symbol வரம்புகளுக்கு ஏற்ப மாற்றிய position அளவு, lots-இல் |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- நிலையான risk சதவீதத்தின் அடிப்படையில் position அளவைக் கணக்கிடுகிறது
- வழக்கமான forex risk management சூத்திரத்தைப் பயன்படுத்துகிறது
- Symbol volume வரம்புகளுக்கு ஏற்ப தானாக மாற்றுகிறது
- Orders-இல் நேரடியாகப் பயன்படுத்தக்கூடிய volume-ஐத் திருப்புகிறது

**முக்கிய அம்சங்கள்:**

- சூத்திரம்: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Pip மதிப்பின் கணக்கீடு: `point × 10 × contract_size`
- Symbol-இன் volume_step-க்கு ஏற்ப round செய்கிறது
- volume_min, volume_max வரம்புகளுக்குள் அமைக்கிறது
- தற்போதைய account balance அடிப்படையில்

**இடர் மேலாண்மை சூத்திரம்:** 

1. Account currency-இல் risk தொகையைக் கணக்கிடவும்
2. 1 lot-க்கான pip மதிப்பைக் கணக்கிடவும்
3. வர்த்தக அளவைக் கணக்கிடும் சூத்திரம் `risk_amount / (sl_pips × pip_value)`.
4. Symbol வரம்புகளுக்கு ஏற்ப round செய்து அமைக்கவும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.calculate_position_size()
    ↓ அழைக்கிறது
MT5Sugar.get_balance()
    ↓ அழைக்கிறது
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**அழைப்பு வரிசை:**

1. Sugar, தற்போதைய balance-ஐப் பெற `get_balance()` அழைக்கிறது
2. Sugar, symbol parameters-க்கு `get_symbol_info()` அழைக்கிறது
3. Sugar, balance மற்றும் risk_percent மூலம் risk_amount கணக்கிடுகிறது
4. Sugar, point மற்றும் contract_size மூலம் pip_value கணக்கிடுகிறது
5. Sugar, சூத்திரம் மூலம் ஆரம்ப volume-ஐக் கணக்கிடுகிறது
6. Sugar, volume_step-க்கு ஏற்ப volume-ஐ round செய்கிறது
7. Sugar, volume_min மற்றும் volume_max வரம்புகளுக்குள் அமைக்கிறது
8. இறுதி volume-ஐத் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- அழைக்கும் செயல்முறைகள்: `get_balance` (வரி 386), `get_symbol_info` (வரி 1615)

---

## எப்போது பயன்படுத்துவது?

**`calculate_position_size()` எப்போது பயன்படுத்துவது:**

- நிலையான risk சதவீத முறையைப் பயன்படுத்தும்போது
- Automated trading systems உருவாக்கும்போது
- பொருத்தமான position அளவுகளைக் கணக்கிடும்போது
- Risk அடிப்படையில் position அளவை அமைக்கும்போது
- Money management விதிகளைப் பின்பற்றும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- நிலையான lot அளவுகளைப் பயன்படுத்தும்போது
- Position அளவை நேரடியாக அமைக்கும்போது
- Stop loss பயன்படுத்தாதபோது
- மேலும் சிக்கலான risk கணக்கீடுகள் தேவைப்பட்டால்
- Position அளவு ஏற்கெனவே தீர்மானிக்கப்பட்டிருந்தால்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: ஒரு trade-க்கு 2% risk கொண்ட அடிப்படை எடுத்துக்காட்டு

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # ஒரு trade-க்கு 2% risk
    sl_pips = 50  # 50 pip Stop Loss

    # Position அளவைக் கணக்கிடவும்
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # கணக்குத் தகவலைப் பெறுங்கள்.
    balance = await sugar.get_balance()

    print(f"அக்கவுண்ட் இருப்பு: ${balance:.2f}")
    print(f"ஒரு வர்த்தகத்திற்கான இழப்பு வரம்பு: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop Loss தொலைவு: {sl_pips} pips")
    print(f"வர்த்தக அளவு: {volume} lots")

    # கணக்கிட்ட அளவில் ஆர்டர் இடுங்கள்.
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"ஆர்டர் இடப்பட்டது: {ticket}")

# வெளியீடு:
# கணக்கு இருப்பு: $10000.00
# ஒரு வர்த்தகத்திற்கான இழப்பு வரம்பு: 2.0% = $200.00
# Stop Loss தொலைவு: 50 pips
# வர்த்தக அளவு: 0.4 lots
# ஆர்டர் இடப்பட்டது: 123456789
```

### எடுத்துக்காட்டு 2: வெவ்வேறு risk அளவுகள்

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # வெவ்வேறு risk அளவுகளை முயலவும்
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"{symbol}: {sl_pips} pip Stop Loss தொலைவுக்கான வர்த்தக அளவுகள்:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% இழப்பு வரம்பு: {volume} lots")

# வெளியீடு:
# 30 pip SL கொண்ட EURUSD position அளவுகள்:
#   0.5% இழப்பு வரம்பு: 0.17 lots
#   1.0% இழப்பு வரம்பு: 0.33 lots
#   2.0% இழப்பு வரம்பு: 0.67 lots
#   5.0% இழப்பு வரம்பு: 1.67 lots
```

### எடுத்துக்காட்டு 3: குறைந்த மற்றும் அதிக தூரமுள்ள Stop Loss

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # வெவ்வேறு stop loss தூரங்கள்
    stop_losses = [20, 50, 100, 200]

    print(f"இழப்பு வரம்பு {risk_percent}% ஆக இருக்கும்போது வர்த்தக அளவுகள்:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lots")

# வெளியீடு:
# 2.0% இழப்பு வரம்புக்கான வர்த்தக அளவுகள்:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## பொதுவான தவறுகள்

**தவறு 1: Pips-க்குப் பதிலாக points பயன்படுத்துதல்**
```python
# தவறு: sl_pips-க்கு pips தேவை; points அல்ல
sl_points = 200  # EURUSD-க்கு 200 points = 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# 20 pips-க்குப் பதிலாக 200 pips எனக் கணக்கிடுவதால் volume பத்து மடங்கு குறைவாகும்
```

**தீர்வு:** Points-ஐ pips-ஆக மாற்றவும்
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**தவறு 2: குறைந்தபட்ச volume-ஐச் சரிபார்க்காமல் விடுதல்**
```python
# மிகக் குறுகிய SL அல்லது குறைந்த risk காரணமாக volume < minimum ஆகலாம்
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# கணக்கீடு 0.001 கொடுத்தாலும் volume_min (0.01) திருப்பும்
```

**தீர்வு:** திரும்பும் மதிப்பைச் சரிபார்க்கவும்
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"எச்சரிக்கை: குறைந்தபட்ச volume பயன்படுத்தப்படுகிறது {volume}")
    print("குறைந்தபட்ச அளவில் மதிப்பிட்ட இழப்பு வரம்பை மீறுகிறதா என்று சரிபாருங்கள்.")
```

**தவறு 3: Trading-இன்போது balance மாறுதல்**
```python
# தொடக்கக் கணக்கு இருப்பை வைத்து வர்த்தக அளவு கணக்கிடப்பட்டது.
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# சில வர்த்தகங்களுக்குப் பிறகு கணக்கு இருப்பு மாறியது.
# எடுத்துக்காட்டு பழைய வர்த்தக அளவையே பயன்படுத்துகிறது.
await sugar.buy_market("EURUSD", volume=volume)  # May risk more/less than 2%
```

**தீர்வு:** ஒவ்வொரு trade-க்கும் முன் மீண்டும் கணக்கிடவும்
```python
# ஒவ்வொரு trade-க்கும் முன் புதிதாகக் கணக்கிடவும்
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# உடனே பயன்படுத்தவும்
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: சரிபார்ப்புடன் position அளவைக் கணக்கிடுதல்**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Risk சரிபார்ப்புடன் position அளவைக் கணக்கிடுகிறது."""
    # கணக்கிடவும்
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # வரம்புகளைப் பெறவும்
    info = await sugar.get_symbol_info(symbol)

    # குறைந்தபட்சத்தில் உள்ளதா எனச் சரிபார்க்கவும்
    if volume == info.volume_min:
        print(f"எச்சரிக்கை: குறைந்தபட்ச volume பயன்படுத்தப்படுகிறது {volume}")
        print(f"மதிப்பிட்ட இழப்பு இதைவிட அதிகமாக இருக்கலாம்: {risk_pct}%")

    # அதிகபட்சத்தில் உள்ளதா எனச் சரிபார்க்கவும்
    if volume == info.volume_max:
        print(f"எச்சரிக்கை: அதிகபட்ச volume பயன்படுத்தப்படுகிறது {volume}")
        print(f"இழப்பு வரம்பை மீறுகிறது: {risk_pct}%. வர்த்தக அளவை மறுபரிசீலனை செய்யுங்கள்.")

    return volume

# பயன்பாடு
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**குறிப்பு 2: Dollar மதிப்பில் மதிப்பிட்ட இழப்பு-ஐக் கணக்கிடவும்**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Dollar மதிப்பில் risk-ஐக் கணக்கிட்டுக் காட்டுகிறது."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # வர்த்தகக் குறியீட்டின் தகவலைப் பெறுங்கள்.
    info = await sugar.get_symbol_info(symbol)

    # Pip மதிப்பைக் கணக்கிடவும்
    pip_value = info.point * 10 * info.contract_size

    # Dollar மதிப்பில் risk-ஐக் கணக்கிடவும்
    dollar_risk = sl_pips * pip_value * volume

    print(f"கணக்கு இருப்பு: ${balance:.2f}")
    print(f"இழப்பு வரம்பு: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"வர்த்தக அளவு: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"மதிப்பிட்ட இழப்பு: ${dollar_risk:.2f}")

# பயன்பாடு
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**குறிப்பு 3: பல positions-க்கு risk பகிர்வு**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """மொத்த risk-ஐப் பல positions-க்கு ஒதுக்குகிறது."""
    # Risk-ஐச் சமமாகப் பகிரவும்
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# பயன்பாடு
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# ஒவ்வொரு position-க்கும் risk 2% (6% / 3 positions)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 மேலும் படிக்க

- [calculate_required_margin](calculate_required_margin.md) - Position-க்கான margin-ஐக் கணக்கிடவும்
- [can_open_position](can_open_position.md) - Position திறக்க முடியுமா எனச் சரிபார்க்கவும்
- [get_balance](../2.%20Account_Properties/get_balance.md) - Account balance-ஐப் பெறவும்
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Symbol parameters-ஐப் பெறவும்
