# Symbol digits-ஐப் பெறுதல் (`get_symbol_digits`)

> வர்த்தகக் குறியீட்டின் விலையில் தசமப் புள்ளிக்குப் பின் எத்தனை இலக்கங்கள் உள்ளன என்பதை வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_symbol_digits(symbol)`
* **திருப்பும் மதிப்பு:** தசமப் புள்ளிக்குப் பின் உள்ள இலக்கங்களின் எண்ணிக்கை (`int`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | தசமப் புள்ளிக்குப் பின் உள்ள இலக்கங்களின் எண்ணிக்கை (எ.கா. EURUSD-க்கு 5, USDJPY-க்கு 3, XAUUSD-க்கு 2) |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- Symbol விலைகளின் decimal துல்லியத்தைப் பெறுகிறது
- விலை வடிவமைப்பிற்கு அவசியம்
- விலைக் கணக்கீடுகளில் பயன்படும்
- Broker-ஐப் பொறுத்த மதிப்பு

**முக்கிய அம்சங்கள்:**

- முக்கிய forex pairs பொதுவாக 5 digits கொண்டவை (EURUSD: 1.08432)
- JPY pairs பொதுவாக 3 digits கொண்டவை (USDJPY: 149.385)
- Metals பொதுவாக 2 digits கொண்டவை (XAUUSD: 2043.50)
- விலையைச் சரியாகக் காட்டத் தேவை
- Rounding கணக்கீடுகளில் பயன்படும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_symbol_digits()
    ↓ அழைக்கிறது
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ அழைக்கிறது
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ returns digits value
```

**அழைப்பு வரிசை:**

1. Sugar, SYMBOL_DIGITS property உடன் `Service.get_symbol_integer()` அழைக்கிறது
2. Service, `Account.symbol_info_integer()`-க்கு அனுப்புகிறது
3. Account, பண்பைத் தேர்ந்தெடுக்கும் enum மதிப்புடன் gRPC கோரிக்கையை அனுப்புகிறது.
4. Terminal, symbol-இன் digits மதிப்பைப் பெறுகிறது
5. தசமப் புள்ளிக்குப் பின் உள்ள இலக்கங்களின் எண்ணிக்கையை integer ஆகத் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## எப்போது பயன்படுத்துவது?

**`get_symbol_digits()` எப்போது பயன்படுத்துவது:**

- காட்டுவதற்காக விலைகளை வடிவமைக்கும்போது
- அனுமதிக்கப்பட்ட துல்லியத்திற்கு விலைகளை round செய்யும்போது
- விலை வேறுபாடுகளைக் கணக்கிடும்போது
- விலை மதிப்புகளைப் பதிவு செய்யும்போது
- விலை input-க்கான validation உருவாக்கும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- SymbolInfo ஏற்கெனவே இருந்தால் info.digits பயன்படுத்தவும்
- Digits தெரிந்த symbols-ஐ நேரடியாக அமைத்திருந்தால்
- துல்லியமான வடிவமைப்பு தேவையில்லாவிட்டால்
- விலைகளுக்குப் பதிலாக volumes-ஐப் பயன்படுத்தும்போது

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: விலைகளைச் சரியாக வடிவமைத்தல்

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # Digits-ஐப் பெறவும்
        digits = await sugar.get_symbol_digits(symbol)

        # தற்போதைய விலையைப் பெறவும்
        bid = await sugar.get_bid(symbol)

        # சரியான துல்லியத்தில் வடிவமைக்கவும்
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} தசம இலக்கங்கள்)")

# வெளியீடு:
# EURUSD: 1.08432 (5 தசம இலக்கங்கள்)
# USDJPY: 149.385 (3 தசம இலக்கங்கள்)
# XAUUSD: 2043.50 (2 தசம இலக்கங்கள்)
```

### எடுத்துக்காட்டு 2: அனுமதிக்கப்பட்ட துல்லியத்திற்கு விலையை round செய்தல்

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # User தனிப்பயன் விலையைக் கணக்கிடுகிறார்
    calculated_price = 1.084567890123  # தசம இடங்கள் அதிகம்

    # அனுமதிக்கப்பட்ட துல்லியத்தைப் பெறவும்
    digits = await sugar.get_symbol_digits(symbol)

    # அனுமதிக்கப்பட்ட துல்லியத்திற்கு round செய்யவும்
    valid_price = round(calculated_price, digits)

    print(f"கணக்கிட்ட மதிப்பு: {calculated_price}")
    print(f"{digits} தசம இலக்கங்களுக்கு வட்டமிட்ட விலை: {valid_price:.{digits}f}")

    # இப்போது order-இல் பயன்படுத்தலாம்
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# வெளியீடு:
# கணக்கிட்ட விலை: 1.084567890123
# 5 தசம இலக்கங்களுக்கு வட்டமிட்ட விலை: 1.08457
```

### எடுத்துக்காட்டு 3: Pip மதிப்பைக் கணக்கிடுதல்

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # இரண்டு விலைகளைப் பெறவும்
    price1 = 1.08432
    price2 = 1.08567

    # Pip அளவை அறிய digits-ஐப் பெறவும்
    digits = await sugar.get_symbol_digits(symbol)

    # வேறுபாட்டைக் கணக்கிடவும்
    diff = abs(price2 - price1)

    # Digits அடிப்படையில் pips-ஆக மாற்றவும்
    if digits == 5 or digits == 3:
        # 5-digit விலை: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4-digit விலை: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} தசம இலக்கங்கள்):")
    print(f"விலை 1: {price1:.{digits}f}")
    print(f"விலை 2: {price2:.{digits}f}")
    print(f"வேறுபாடு: {pips:.1f} pips")

# வெளியீடு:
# EURUSD (5 தசம இலக்கங்கள்):
# முதல் விலை: 1.08432
# இரண்டாம் விலை: 1.08567
# வேறுபாடு: 13.5 pips
```

---

## பொதுவான தவறுகள்

**தவறு 1: Digits-ஐ நிலையாக அமைத்தல்**
```python
# தவறு: Broker-க்கு ஏற்ப digits மாறலாம்
price = 1.08432
formatted = f"{price:.5f}"  # விலைக்கு 5 தசம இலக்கங்கள் இருப்பதாகக் கருதுகிறது.

# சில brokers-இல் செயல்படும்; மற்றவற்றில் தோல்வியடையும்
```

**தீர்வு:** ஒவ்வொரு முறையும் தற்போதைய மதிப்பைப் பெறவும்
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**தவறு 2: Digits மற்றும் point-ஐக் குழப்புதல்**
```python
# தவறு: digits மற்றும் point மதிப்பு ஒன்றல்ல
digits = await sugar.get_symbol_digits("EURUSD")  # 5 எனத் திருப்பும்

# இது point (0.00001) மதிப்புக்குச் சமமல்ல
point = 10 ** -digits  # 0.00001 ✓
```

**தீர்வு:** Point மதிப்புக்கு SymbolInfo பயன்படுத்தவும்
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**தவறு 3: தவறான decimal separator பயன்படுத்துதல்**
```python
# System locale comma-ஐப் பயன்படுத்தலாம்
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # f வடிவமைப்பு 1.08432 என்றே வழங்கும். உள்ளூர் எண் வடிவத்துக்கு n வகையைப் பயன்படுத்தலாம்.

# MT5 comma-க்குப் பதிலாக dot-ஐ எதிர்பார்க்கிறது
```

**தீர்வு:** புள்ளியை separator ஆகப் பயன்படுத்தவும்
```python
# MT5-க்கு எப்போதும் dot பயன்படுத்தவும்
formatted = f"{price:.{digits}f}".replace(',', '.')

# அல்லது வடிவத்தை நேரடியாக அமைக்கவும்
formatted = "{:.{}f}".format(price, digits)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: விலையை வடிவமைக்க உதவும் முறை**
```python
async def format_price(sugar, symbol, price):
    """Symbol-க்கு ஏற்ற துல்லியத்தில் விலையை வடிவமைக்கிறது."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# பயன்பாடு
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"விற்பனை விலை (BID): {formatted}")
```

**குறிப்பு 2: விலை சரிபார்ப்பு**
```python
async def validate_price_precision(sugar, symbol, price):
    """விலையின் துல்லியம் சரியாக உள்ளதா எனச் சரிபார்க்கிறது."""
    digits = await sugar.get_symbol_digits(symbol)

    # அனுமதிக்கப்பட்ட துல்லியத்திற்கு round செய்யவும்
    rounded = round(price, digits)

    # மாறியுள்ளதா எனச் சரிபார்க்கவும்
    if rounded != price:
        print(f"எச்சரிக்கை: விலை {price} Round செய்யப்பட்ட மதிப்பு: {rounded:.{digits}f}")
        return rounded

    return price

# பயன்பாடு
price = 1.084567890  # தசம இடங்கள் அதிகம்
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**குறிப்பு 3: பல symbols-இன் விலை அட்டவணை**
```python
async def price_table(sugar, symbols):
    """பல symbols-இன் விலைகளை உரிய வடிவத்தில் காட்டுகிறது."""
    print(f"{'குறியீடு':<10} {'BID':<12} {'ASK':<12} {'இடைவெளி'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# பயன்பாடு
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# வெளியீடு:
# குறியீடு   BID          ASK          இடைவெளி
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 மேலும் படிக்க

- [get_symbol_info](get_symbol_info.md) - முழு symbol தகவலைப் பெறவும் (digits உட்பட)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - தற்போதைய BID விலையைப் பெறவும்
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - தற்போதைய ASK விலையைப் பெறவும்
